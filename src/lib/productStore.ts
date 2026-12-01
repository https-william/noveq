import fs from 'fs';
import path from 'path';
import { Product, ProductSize } from '@/types/commerce';
import { DROP_001_PRODUCTS } from '@/data/products';
import { supabaseAdmin } from '@/lib/supabase';

/**
 * NOVEQ Authoritative Product Repository
 *
 * Cloud-First Multi-Tier Architecture:
 * 1. Supabase Storage ('products' bucket -> 'catalog/products.json') is the single authoritative source.
 * 2. In-Memory Cache: short TTL (15s) for storefront speed; bypassed (`force=true`) for all admin reads & writes.
 * 3. Local Filesystem ('data/products.json'): kept in sync in local dev; NEVER overwrites cloud on cold serverless starts.
 * 4. Static Fallback: DROP_001_PRODUCTS only if both cloud and disk are empty/unreachable.
 */

const STORAGE_BUCKET = 'products';
const STORAGE_PATH = 'catalog/products.json';
const DATA_DIR = path.join(process.cwd(), 'data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const CACHE_TTL_MS = 15_000;

export interface CatalogSyncMeta {
  source: 'supabase_storage' | 'local_disk' | 'static_fallback';
  cloudConfigured: boolean;
  cloudSynced: boolean;
  lastSyncedAt: string | null;
  error?: string;
}

declare global {
  // eslint-disable-next-line no-var
  var __noveq_products: Map<string, Product> | undefined;
  // eslint-disable-next-line no-var
  var __noveq_last_synced: number | undefined;
  // eslint-disable-next-line no-var
  var __noveq_products_sync_meta: CatalogSyncMeta | undefined;
}

const productsStore: Map<string, Product> =
  global.__noveq_products ?? new Map<string, Product>();

if (process.env.NODE_ENV !== 'production') {
  global.__noveq_products = productsStore;
}

function hasSupabaseReadCredentials(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
}

function hasSupabaseWriteCredentials(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

function setSyncMeta(meta: CatalogSyncMeta) {
  global.__noveq_products_sync_meta = meta;
}

export function getCatalogSyncMeta(): CatalogSyncMeta {
  return (
    global.__noveq_products_sync_meta ?? {
      source: 'local_disk',
      cloudConfigured: hasSupabaseWriteCredentials(),
      cloudSynced: false,
      lastSyncedAt: null,
    }
  );
}

function normalizeProduct(item: Product): Product {
  return {
    ...item,
    hidden: item.publish_status === 'draft' || Boolean(item.hidden),
    restocking: Boolean(item.restocking),
  };
}

function readLocalDiskProducts(): Product[] | null {
  try {
    if (fs.existsSync(PRODUCTS_FILE)) {
      const data = fs.readFileSync(PRODUCTS_FILE, 'utf-8');
      const list: Product[] = JSON.parse(data);
      if (Array.isArray(list) && list.length > 0) {
        return list.map(normalizeProduct);
      }
    }
  } catch {
    // Ignore read-only/corrupt local disk issues
  }
  return null;
}

function writeLocalDiskProducts(list: Product[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(list, null, 2), 'utf-8');
  } catch {
    // Serverless runtime (Vercel read-only filesystem)
  }
}

function seedInitialMemory(): void {
  if (productsStore.size === 0) {
    const diskList = readLocalDiskProducts();
    const source = diskList && diskList.length > 0 ? diskList : DROP_001_PRODUCTS;
    for (const item of source) {
      productsStore.set(item.slug, normalizeProduct(item));
    }
  }
}

seedInitialMemory();

/**
 * Download authoritative catalog from Supabase Storage.
 * Uses authenticated service-role download first to avoid stale CDN caches.
 */
async function fetchCatalogFromSupabase(): Promise<{
  products: Product[] | null;
  notFound: boolean;
  error?: string;
}> {
  if (!hasSupabaseReadCredentials()) {
    return {
      products: null,
      notFound: false,
      error: 'Supabase URL is not configured.',
    };
  }

  let lastError: string | undefined;
  let notFound = false;

  if (hasSupabaseWriteCredentials()) {
    try {
      const { data, error } = await supabaseAdmin.storage
        .from(STORAGE_BUCKET)
        .download(STORAGE_PATH);

      if (!error && data) {
        const text = await data.text();
        const parsed: Product[] = JSON.parse(text);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return { products: parsed.map(normalizeProduct), notFound: false };
        }
      } else if (error) {
        lastError = error.message || 'Supabase catalog download failed.';
        const lower = lastError.toLowerCase();
        if (lower.includes('not found') || lower.includes('404') || lower.includes('object not found')) {
          notFound = true;
        }
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Supabase download exception.';
    }
  }

  // Fallback via public Storage URL with cache-busting query param
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl) {
      const publicUrl = `${supabaseUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${STORAGE_PATH}?t=${Date.now()}`;
      const res = await fetch(publicUrl, { cache: 'no-store' });
      if (res.ok) {
        const parsed: Product[] = await res.json();
        if (Array.isArray(parsed) && parsed.length > 0) {
          return { products: parsed.map(normalizeProduct), notFound: false };
        }
      } else if (res.status === 404) {
        notFound = true;
      }
    }
  } catch (err) {
    if (!lastError) {
      lastError = err instanceof Error ? err.message : 'Public catalog fetch failed.';
    }
  }

  return { products: null, notFound, error: lastError };
}

/**
 * Upload entire catalog to Supabase Storage and return real sync result.
 */
async function syncCatalogToSupabase(
  list: Product[]
): Promise<{ ok: boolean; error?: string }> {
  if (!hasSupabaseWriteCredentials()) {
    return {
      ok: false,
      error: 'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.',
    };
  }

  try {
    const buffer = Buffer.from(JSON.stringify(list, null, 2), 'utf-8');
    const { error } = await supabaseAdmin.storage
      .from(STORAGE_BUCKET)
      .upload(STORAGE_PATH, buffer, {
        contentType: 'application/json',
        cacheControl: 'no-cache, no-store, max-age=0',
        upsert: true,
      });

    if (error) {
      // eslint-disable-next-line no-console
      console.error('[ProductStore] Supabase upload error:', error.message);
      return { ok: false, error: error.message };
    }

    const nowIso = new Date().toISOString();
    global.__noveq_last_synced = Date.now();
    setSyncMeta({
      source: 'supabase_storage',
      cloudConfigured: true,
      cloudSynced: true,
      lastSyncedAt: nowIso,
    });
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Supabase upload threw.';
    // eslint-disable-next-line no-console
    console.error('[ProductStore] Supabase sync exception:', message);
    return { ok: false, error: message };
  }
}

/**
 * Hydrate in-memory catalog from authoritative Supabase Storage.
 * Never overwrites cloud with bundled deploy files on cold starts.
 */
export async function ensureProductsLoaded(force = false): Promise<CatalogSyncMeta> {
  const now = Date.now();
  const lastSync = global.__noveq_last_synced || 0;
  const isStale = now - lastSync > CACHE_TTL_MS;

  if (!force && !isStale && productsStore.size > 0 && global.__noveq_products_sync_meta) {
    return global.__noveq_products_sync_meta;
  }

  const cloudResult = await fetchCatalogFromSupabase();
  if (cloudResult.products && cloudResult.products.length > 0) {
    productsStore.clear();
    for (const item of cloudResult.products) {
      productsStore.set(item.slug, item);
    }
    global.__noveq_last_synced = now;
    writeLocalDiskProducts(cloudResult.products);
    const meta: CatalogSyncMeta = {
      source: 'supabase_storage',
      cloudConfigured: hasSupabaseWriteCredentials(),
      cloudSynced: true,
      lastSyncedAt: new Date(now).toISOString(),
    };
    setSyncMeta(meta);
    return meta;
  }

  // Only bootstrap cloud if the catalog file genuinely does not exist yet (404)
  const diskList = readLocalDiskProducts();
  const fallbackList =
    diskList && diskList.length > 0 ? diskList : DROP_001_PRODUCTS.map(normalizeProduct);

  if (productsStore.size === 0 || force) {
    productsStore.clear();
    for (const item of fallbackList) {
      productsStore.set(item.slug, item);
    }
  }

  if (cloudResult.notFound && hasSupabaseWriteCredentials()) {
    const seeded = await syncCatalogToSupabase(Array.from(productsStore.values()));
    if (seeded.ok) {
      return getCatalogSyncMeta();
    }
  }

  const meta: CatalogSyncMeta = {
    source: diskList && diskList.length > 0 ? 'local_disk' : 'static_fallback',
    cloudConfigured: hasSupabaseWriteCredentials(),
    cloudSynced: false,
    lastSyncedAt: lastSync ? new Date(lastSync).toISOString() : null,
    error: cloudResult.error || 'Using local catalog fallback.',
  };
  setSyncMeta(meta);
  return meta;
}

/**
 * Synchronous getters (hot in-memory store)
 */
export function getStorefrontProducts(includeHidden = false): Product[] {
  const all = Array.from(productsStore.values());
  if (includeHidden) return all;
  return all.filter((p) => !p.hidden && p.publish_status !== 'draft');
}

export function getAllAdminProducts(): Product[] {
  return Array.from(productsStore.values());
}

export function getProductBySlug(slug: string): Product | undefined {
  if (productsStore.has(slug)) {
    return productsStore.get(slug);
  }
  if (slug === 'the-braid-slide-pam') {
    return productsStore.get('the-weave-slide-pam');
  }
  return undefined;
}

/**
 * Async getters (guarantee latest cloud state)
 */
export async function getStorefrontProductsAsync(
  includeHidden = false
): Promise<Product[]> {
  await ensureProductsLoaded(false);
  return getStorefrontProducts(includeHidden);
}

export async function getAllAdminProductsAsync(): Promise<Product[]> {
  await ensureProductsLoaded(true);
  return getAllAdminProducts();
}

export async function getAllAdminProductsWithMetaAsync(): Promise<{
  products: Product[];
  sync: CatalogSyncMeta;
}> {
  const sync = await ensureProductsLoaded(true);
  return { products: getAllAdminProducts(), sync };
}

export async function getProductBySlugAsync(
  slug: string
): Promise<Product | undefined> {
  await ensureProductsLoaded(false);
  return getProductBySlug(slug);
}

/**
 * Mutators: Always hydrate latest cloud state first so cold serverless lambdas
 * never overwrite concurrent catalog changes.
 */
export async function saveProduct(
  product: Product
): Promise<{ product: Product; cloudSynced: boolean; syncError?: string }> {
  await ensureProductsLoaded(true);
  const normalized = normalizeProduct(product);
  productsStore.set(normalized.slug, normalized);
  const list = Array.from(productsStore.values());
  writeLocalDiskProducts(list);
  const syncRes = await syncCatalogToSupabase(list);
  return {
    product: normalized,
    cloudSynced: syncRes.ok,
    syncError: syncRes.error,
  };
}

export async function updateProduct(
  slug: string,
  updates: Partial<Product>
): Promise<{ product: Product; cloudSynced: boolean; syncError?: string } | undefined> {
  await ensureProductsLoaded(true);
  const existing = productsStore.get(slug);
  if (!existing) return undefined;

  const updated = normalizeProduct({
    ...existing,
    ...updates,
    slug: updates.slug || existing.slug,
  });

  if (updates.slug && updates.slug !== slug) {
    productsStore.delete(slug);
  }

  productsStore.set(updated.slug, updated);
  const list = Array.from(productsStore.values());
  writeLocalDiskProducts(list);
  const syncRes = await syncCatalogToSupabase(list);
  return {
    product: updated,
    cloudSynced: syncRes.ok,
    syncError: syncRes.error,
  };
}

export async function updatePriceAndStock(
  slug: string,
  price: number,
  stock: number,
  sizes?: ProductSize[]
): Promise<{ product: Product; cloudSynced: boolean; syncError?: string } | undefined> {
  await ensureProductsLoaded(true);
  const prod = productsStore.get(slug);
  if (!prod) return undefined;

  const updated: Product = normalizeProduct({
    ...prod,
    price,
    stock,
    sizes: sizes && sizes.length > 0 ? sizes : prod.sizes,
  });

  productsStore.set(slug, updated);
  const list = Array.from(productsStore.values());
  writeLocalDiskProducts(list);
  const syncRes = await syncCatalogToSupabase(list);
  return {
    product: updated,
    cloudSynced: syncRes.ok,
    syncError: syncRes.error,
  };
}

export async function toggleProductVisibility(
  slug: string,
  hidden?: boolean
): Promise<{ product: Product; cloudSynced: boolean; syncError?: string } | undefined> {
  await ensureProductsLoaded(true);
  const prod = productsStore.get(slug);
  if (!prod) return undefined;

  const nextHidden = hidden !== undefined ? hidden : !prod.hidden;
  const updated: Product = {
    ...prod,
    hidden: nextHidden,
    publish_status: nextHidden ? 'draft' : 'published',
  };

  productsStore.set(slug, updated);
  const list = Array.from(productsStore.values());
  writeLocalDiskProducts(list);
  const syncRes = await syncCatalogToSupabase(list);
  return {
    product: updated,
    cloudSynced: syncRes.ok,
    syncError: syncRes.error,
  };
}

export async function toggleProductRestocking(
  slug: string,
  restocking?: boolean
): Promise<{ product: Product; cloudSynced: boolean; syncError?: string } | undefined> {
  await ensureProductsLoaded(true);
  const prod = productsStore.get(slug);
  if (!prod) return undefined;

  const nextRestocking = restocking !== undefined ? restocking : !prod.restocking;
  const updated: Product = {
    ...prod,
    restocking: nextRestocking,
  };

  productsStore.set(slug, updated);
  const list = Array.from(productsStore.values());
  writeLocalDiskProducts(list);
  const syncRes = await syncCatalogToSupabase(list);
  return {
    product: updated,
    cloudSynced: syncRes.ok,
    syncError: syncRes.error,
  };
}

export async function deleteProduct(
  slug: string
): Promise<{ removed: boolean; cloudSynced: boolean; syncError?: string }> {
  await ensureProductsLoaded(true);
  if (!productsStore.has(slug)) {
    return { removed: false, cloudSynced: false };
  }
  const removed = productsStore.delete(slug);
  if (removed) {
    const list = Array.from(productsStore.values());
    writeLocalDiskProducts(list);
    const syncRes = await syncCatalogToSupabase(list);
    return { removed: true, cloudSynced: syncRes.ok, syncError: syncRes.error };
  }
  return { removed: false, cloudSynced: false };
}

/**
 * Force-push current hydrated catalog to Supabase Storage (used by Sync Now).
 */
export async function forceReconcileCatalogToCloud(): Promise<CatalogSyncMeta> {
  await ensureProductsLoaded(true);
  const list = Array.from(productsStore.values());
  writeLocalDiskProducts(list);
  const syncRes = await syncCatalogToSupabase(list);
  if (!syncRes.ok) {
    const meta: CatalogSyncMeta = {
      source: 'local_disk',
      cloudConfigured: hasSupabaseWriteCredentials(),
      cloudSynced: false,
      lastSyncedAt: getCatalogSyncMeta().lastSyncedAt,
      error: syncRes.error,
    };
    setSyncMeta(meta);
    return meta;
  }
  return getCatalogSyncMeta();
}
