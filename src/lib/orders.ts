import fs from 'fs';
import path from 'path';
import { Order, PaymentStatus } from '@/types/commerce';
import { supabaseAdmin } from './supabase';

/**
 * Authoritative Server-Side Order Repository
 *
 * Cloud-First Persistence:
 * 1. Supabase Storage ('products' bucket -> 'orders/orders.json' + individual 'orders/<id>.json')
 * 2. Supabase Postgres 'orders' table (auto-detected; syncs when table exists)
 * 3. In-memory cache + local disk file 'data/orders.json' (dev mirror & offline fallback)
 *
 * Every mutation hydrates from Supabase Storage first so cold serverless lambdas
 * never overwrite cloud orders with stale deployment files or 404 on deletes.
 */

const DATA_DIR = path.join(process.cwd(), 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const STORAGE_BUCKET = 'products';
const STORAGE_ORDERS_FILE = 'orders/orders.json';

export interface OrdersSyncMeta {
  source: 'supabase_storage' | 'local_disk';
  cloudConfigured: boolean;
  cloudSynced: boolean;
  postgresTableReady: boolean;
  lastSyncedAt: string | null;
  error?: string;
}

declare global {
  // eslint-disable-next-line no-var
  var __noveq_orders: Map<string, Order> | undefined;
  // eslint-disable-next-line no-var
  var __noveq_orders_sync_meta: OrdersSyncMeta | undefined;
}

function loadInitialOrders(): Map<string, Order> {
  const map = new Map<string, Order>();
  try {
    if (fs.existsSync(ORDERS_FILE)) {
      const data = fs.readFileSync(ORDERS_FILE, 'utf-8');
      const list: Order[] = JSON.parse(data);
      for (const item of list) {
        if (item?.id && item?.customer) {
          map.set(item.id, item);
        }
      }
    }
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[OrderStore] Failed to load initial orders from disk:', err);
  }
  return map;
}

const ordersStore: Map<string, Order> =
  global.__noveq_orders ?? loadInitialOrders();

if (process.env.NODE_ENV !== 'production') {
  global.__noveq_orders = ordersStore;
}

function hasSupabaseCredentials(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

function sortOrdersDesc(list: Order[]): Order[] {
  return list.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

function persistOrdersToFile(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const list = sortOrdersDesc(Array.from(ordersStore.values()));
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(list, null, 2), 'utf-8');
  } catch {
    // Serverless runtime (read-only filesystem)
  }
}

function setOrdersSyncMeta(meta: OrdersSyncMeta) {
  global.__noveq_orders_sync_meta = meta;
}

export function getOrdersSyncMeta(): OrdersSyncMeta {
  return (
    global.__noveq_orders_sync_meta ?? {
      source: 'local_disk',
      cloudConfigured: hasSupabaseCredentials(),
      cloudSynced: false,
      postgresTableReady: false,
      lastSyncedAt: null,
    }
  );
}

/**
 * Hydrate ordersStore from Supabase Storage (orders/orders.json) and reconcile
 * any orphaned individual orders/<id>.json files or Postgres rows.
 */
async function hydrateOrdersFromCloud(): Promise<OrdersSyncMeta> {
  const configured = hasSupabaseCredentials();
  if (!configured) {
    const meta: OrdersSyncMeta = {
      source: 'local_disk',
      cloudConfigured: false,
      cloudSynced: false,
      postgresTableReady: false,
      lastSyncedAt: null,
      error: 'Missing Supabase server credentials.',
    };
    setOrdersSyncMeta(meta);
    return meta;
  }

  let storageSynced = false;
  let storageError: string | undefined;
  let postgresTableReady = false;

  // 1. Download aggregated orders/orders.json from Supabase Storage
  try {
    const { data, error } = await supabaseAdmin.storage
      .from(STORAGE_BUCKET)
      .download(STORAGE_ORDERS_FILE);

    if (!error && data) {
      const text = await data.text();
      const parsed: Order[] = JSON.parse(text);
      if (Array.isArray(parsed)) {
        ordersStore.clear();
        for (const item of parsed) {
          if (item?.id && item?.customer) {
            ordersStore.set(item.id, item);
          }
        }
        storageSynced = true;
      }
    } else if (error) {
      storageError = error.message;
    }
  } catch (err) {
    storageError = err instanceof Error ? err.message : 'Failed reading cloud orders.';
  }

  // 2. Reconcile any individual orders/<id>.json files missing from orders.json
  if (storageSynced) {
    try {
      const { data: files, error: listErr } = await supabaseAdmin.storage
        .from(STORAGE_BUCKET)
        .list('orders', { limit: 200 });

      if (!listErr && Array.isArray(files)) {
        const missingFiles = files.filter((f) => {
          if (!f.name.endsWith('.json')) return false;
          if (f.name === 'orders.json' || f.name === 'test.json') return false;
          const inferredId = f.name.replace(/\.json$/, '');
          return !ordersStore.has(inferredId);
        });

        if (missingFiles.length > 0) {
          await Promise.all(
            missingFiles.map(async (f) => {
              try {
                const { data, error } = await supabaseAdmin.storage
                  .from(STORAGE_BUCKET)
                  .download(`orders/${f.name}`);
                if (!error && data) {
                  const parsed = JSON.parse(await data.text());
                  if (parsed?.id && parsed?.customer && Array.isArray(parsed?.items)) {
                    ordersStore.set(parsed.id, parsed as Order);
                  }
                }
              } catch {
                // Skip non-order JSON files
              }
            })
          );
        }
      }
    } catch {
      // Non-fatal reconciliation check
    }
  }

  // 3. Probe/merge Supabase Postgres public.orders table when present
  try {
    const { data: pgRows, error: pgError } = await supabaseAdmin
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);

    if (!pgError && Array.isArray(pgRows)) {
      postgresTableReady = true;
      for (const row of pgRows) {
        if (!row?.id || !row?.customer) continue;
        if (!ordersStore.has(row.id)) {
          ordersStore.set(row.id, {
            id: row.id,
            createdAt: row.created_at,
            status: row.status,
            customer: row.customer,
            items: row.items || [],
            subtotal: Number(row.subtotal) || 0,
            deliveryFee: Number(row.delivery_fee) || 0,
            total: Number(row.total) || 0,
            currency: row.currency || 'NGN',
            deliveryExpectation: row.delivery_expectation || '',
            payment: row.payment,
            notes: row.notes || undefined,
          });
        }
      }
    }
  } catch {
    postgresTableReady = false;
  }

  if (storageSynced) {
    persistOrdersToFile();
  } else if (ordersStore.size === 0) {
    reloadOrdersFromDisk();
  }

  const meta: OrdersSyncMeta = {
    source: storageSynced ? 'supabase_storage' : 'local_disk',
    cloudConfigured: configured,
    cloudSynced: storageSynced,
    postgresTableReady,
    lastSyncedAt: storageSynced ? new Date().toISOString() : getOrdersSyncMeta().lastSyncedAt,
    error: storageSynced ? undefined : storageError,
  };
  setOrdersSyncMeta(meta);
  return meta;
}

/**
 * Upload individual order and aggregated orders.json to Supabase Storage,
 * checking actual SDK { error } results so failures are never silent.
 */
async function syncOrderToCloudStorage(
  order?: Order
): Promise<{ ok: boolean; error?: string }> {
  if (!hasSupabaseCredentials()) {
    return { ok: false, error: 'Missing Supabase server credentials.' };
  }

  try {
    if (order) {
      const { error: singleErr } = await supabaseAdmin.storage
        .from(STORAGE_BUCKET)
        .upload(
          `orders/${order.id}.json`,
          Buffer.from(JSON.stringify(order, null, 2), 'utf-8'),
          {
            contentType: 'application/json',
            cacheControl: 'no-cache, no-store, max-age=0',
            upsert: true,
          }
        );

      if (singleErr) {
        // eslint-disable-next-line no-console
        console.error('[OrderStore] Individual order upload error:', singleErr.message);
        return { ok: false, error: singleErr.message };
      }
    }

    const allList = sortOrdersDesc(Array.from(ordersStore.values()));
    const { error: listErr } = await supabaseAdmin.storage
      .from(STORAGE_BUCKET)
      .upload(
        STORAGE_ORDERS_FILE,
        Buffer.from(JSON.stringify(allList, null, 2), 'utf-8'),
        {
          contentType: 'application/json',
          cacheControl: 'no-cache, no-store, max-age=0',
          upsert: true,
        }
      );

    if (listErr) {
      // eslint-disable-next-line no-console
      console.error('[OrderStore] Aggregated orders upload error:', listErr.message);
      return { ok: false, error: listErr.message };
    }

    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Supabase storage upload exception.';
    // eslint-disable-next-line no-console
    console.error('[OrderStore] Supabase storage upload exception:', message);
    return { ok: false, error: message };
  }
}

/**
 * Upsert order to Supabase Postgres table when available (awaited safely).
 */
async function syncOrderToPostgres(order: Order): Promise<boolean> {
  if (!hasSupabaseCredentials()) return false;
  try {
    const { error } = await supabaseAdmin.from('orders').upsert({
      id: order.id,
      created_at: order.createdAt,
      status: order.status,
      customer: order.customer,
      items: order.items,
      subtotal: order.subtotal,
      delivery_fee: order.deliveryFee,
      total: order.total,
      currency: order.currency,
      delivery_expectation: order.deliveryExpectation,
      payment: order.payment,
      notes: order.notes || null,
    });

    if (error) {
      if (!error.message?.includes('schema cache') && !error.message?.includes('does not exist')) {
        // eslint-disable-next-line no-console
        console.error('[OrderStore] Postgres sync error:', error.message);
      }
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Save an order safely: hydrates cloud orders first so cold lambdas NEVER wipe existing orders.
 */
export async function saveOrder(order: Order): Promise<Order> {
  await hydrateOrdersFromCloud();

  ordersStore.set(order.id, order);
  persistOrdersToFile();

  const [storageRes, pgOk] = await Promise.all([
    syncOrderToCloudStorage(order),
    syncOrderToPostgres(order),
  ]);

  setOrdersSyncMeta({
    source: storageRes.ok ? 'supabase_storage' : 'local_disk',
    cloudConfigured: hasSupabaseCredentials(),
    cloudSynced: storageRes.ok,
    postgresTableReady: pgOk || getOrdersSyncMeta().postgresTableReady,
    lastSyncedAt: storageRes.ok ? new Date().toISOString() : getOrdersSyncMeta().lastSyncedAt,
    error: storageRes.error,
  });

  return order;
}

/**
 * Fetch a single order by ID with cloud-backed failover.
 */
export async function getOrderById(orderId: string): Promise<Order | undefined> {
  if (hasSupabaseCredentials()) {
    try {
      const { data, error } = await supabaseAdmin.storage
        .from(STORAGE_BUCKET)
        .download(`orders/${orderId}.json`);

      if (!error && data) {
        const parsed: Order = JSON.parse(await data.text());
        if (parsed?.id) {
          ordersStore.set(parsed.id, parsed);
          return parsed;
        }
      }
    } catch {
      // Continue to aggregated lookup
    }

    await hydrateOrdersFromCloud();
    if (ordersStore.has(orderId)) {
      return ordersStore.get(orderId);
    }
  }

  if (ordersStore.has(orderId)) {
    return ordersStore.get(orderId);
  }

  reloadOrdersFromDisk();
  return ordersStore.get(orderId);
}

export function reloadOrdersFromDisk(): Map<string, Order> {
  const diskOrders = loadInitialOrders();
  for (const [k, v] of diskOrders.entries()) {
    if (!ordersStore.has(k)) {
      ordersStore.set(k, v);
    }
  }
  return ordersStore;
}

/**
 * Fetch all orders, refreshing from authoritative cloud storage.
 */
export async function getAllOrders(): Promise<Order[]> {
  await hydrateOrdersFromCloud();
  return sortOrdersDesc(Array.from(ordersStore.values()));
}

export async function getAllOrdersWithMeta(): Promise<{
  orders: Order[];
  sync: OrdersSyncMeta;
}> {
  const sync = await hydrateOrdersFromCloud();
  return {
    orders: sortOrdersDesc(Array.from(ordersStore.values())),
    sync,
  };
}

/**
 * Look up an order by Paystack transaction reference.
 */
export async function getOrderByReference(
  reference: string
): Promise<Order | undefined> {
  for (const order of ordersStore.values()) {
    if (order.payment?.reference === reference) {
      return order;
    }
  }

  await getAllOrders();

  for (const order of ordersStore.values()) {
    if (order.payment?.reference === reference) {
      return order;
    }
  }

  return undefined;
}

/**
 * Update order status with cloud-first hydration.
 */
export async function updateOrderStatus(
  orderId: string,
  status: Order['status']
): Promise<Order | undefined> {
  await hydrateOrdersFromCloud();
  const order = ordersStore.get(orderId) || (await getOrderById(orderId));
  if (!order) return undefined;

  const updated: Order = { ...order, status };
  ordersStore.set(orderId, updated);
  persistOrdersToFile();

  const [storageRes, pgOk] = await Promise.all([
    syncOrderToCloudStorage(updated),
    syncOrderToPostgres(updated),
  ]);

  setOrdersSyncMeta({
    source: storageRes.ok ? 'supabase_storage' : 'local_disk',
    cloudConfigured: hasSupabaseCredentials(),
    cloudSynced: storageRes.ok,
    postgresTableReady: pgOk || getOrdersSyncMeta().postgresTableReady,
    lastSyncedAt: storageRes.ok ? new Date().toISOString() : getOrdersSyncMeta().lastSyncedAt,
    error: storageRes.error,
  });

  return updated;
}

/**
 * Update order payment details and sync everywhere.
 */
export async function updateOrderPayment(
  orderId: string,
  paymentStatus: PaymentStatus,
  details?: { paidAt?: string; errorMessage?: string }
): Promise<Order | undefined> {
  await hydrateOrdersFromCloud();
  const order = ordersStore.get(orderId) || (await getOrderById(orderId));
  if (!order) return undefined;

  const updated: Order = {
    ...order,
    payment: {
      ...order.payment,
      status: paymentStatus,
    },
  };

  if (paymentStatus === 'success') {
    updated.status = 'paid';
    updated.payment.paidAt = details?.paidAt || new Date().toISOString();
  } else if (paymentStatus === 'failed') {
    updated.payment.errorMessage = details?.errorMessage || 'Payment failed or declined.';
  } else if (paymentStatus === 'cancelled') {
    updated.payment.errorMessage = 'Payment was cancelled by the customer.';
  } else if (paymentStatus === 'timed_out') {
    updated.payment.errorMessage = 'Payment session timed out.';
  }

  ordersStore.set(orderId, updated);
  persistOrdersToFile();

  const [storageRes, pgOk] = await Promise.all([
    syncOrderToCloudStorage(updated),
    syncOrderToPostgres(updated),
  ]);

  setOrdersSyncMeta({
    source: storageRes.ok ? 'supabase_storage' : 'local_disk',
    cloudConfigured: hasSupabaseCredentials(),
    cloudSynced: storageRes.ok,
    postgresTableReady: pgOk || getOrdersSyncMeta().postgresTableReady,
    lastSyncedAt: storageRes.ok ? new Date().toISOString() : getOrdersSyncMeta().lastSyncedAt,
    error: storageRes.error,
  });

  return updated;
}

/**
 * Delete an order safely across cloud storage, Postgres, and disk.
 * Hydrates from cloud first so cold serverless lambdas never 404 on valid orders.
 */
export async function deleteOrder(
  orderId: string
): Promise<{ removed: boolean; cloudSynced: boolean; syncError?: string }> {
  await hydrateOrdersFromCloud();
  const removed = ordersStore.delete(orderId);
  if (!removed) {
    return { removed: false, cloudSynced: false };
  }

  persistOrdersToFile();

  let cloudSynced = false;
  let syncError: string | undefined;

  if (hasSupabaseCredentials()) {
    try {
      await supabaseAdmin.storage
        .from(STORAGE_BUCKET)
        .remove([`orders/${orderId}.json`]);

      const storageRes = await syncOrderToCloudStorage();
      cloudSynced = storageRes.ok;
      syncError = storageRes.error;

      await supabaseAdmin
        .from('orders')
        .delete()
        .eq('id', orderId)
        .then(() => {}, () => {});
    } catch (err) {
      syncError = err instanceof Error ? err.message : 'Cloud deletion error.';
    }
  }

  return { removed: true, cloudSynced, syncError };
}

/**
 * Force-reconcile all orders between Supabase Storage, Postgres, and local disk.
 */
export async function forceReconcileOrdersToCloud(): Promise<{
  count: number;
  sync: OrdersSyncMeta;
}> {
  const meta = await hydrateOrdersFromCloud();
  persistOrdersToFile();
  const storageRes = await syncOrderToCloudStorage();
  const finalMeta: OrdersSyncMeta = {
    ...meta,
    cloudSynced: storageRes.ok,
    lastSyncedAt: storageRes.ok ? new Date().toISOString() : meta.lastSyncedAt,
    error: storageRes.error || meta.error,
  };
  setOrdersSyncMeta(finalMeta);
  return { count: ordersStore.size, sync: finalMeta };
}
