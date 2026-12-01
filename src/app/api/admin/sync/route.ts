import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import {
  getAllOrdersWithMeta,
  forceReconcileOrdersToCloud,
} from '@/lib/orders';
import {
  getAllAdminProductsWithMetaAsync,
  forceReconcileCatalogToCloud,
} from '@/lib/productStore';
import {
  getAllSubscribersWithMetaAsync,
  forceReconcileSubscribersToCloud,
} from '@/lib/subscribers';
import { checkGoogleSheetsHealth } from '@/services/googleSheetsService';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

export interface StudioSyncReport {
  checkedAt: string;
  overall: 'healthy' | 'degraded' | 'offline';
  summary: string;
  orders: {
    count: number;
    cloudSynced: boolean;
    postgresTableReady: boolean;
    source: string;
    lastSyncedAt: string | null;
    error?: string;
  };
  catalog: {
    count: number;
    cloudSynced: boolean;
    source: string;
    lastSyncedAt: string | null;
    error?: string;
  };
  subscribers: {
    count: number;
    postgresSynced: boolean;
    storageSynced: boolean;
    lastSyncedAt: string | null;
    error?: string;
  };
  sheets: {
    healthy: boolean;
    message: string;
    spreadsheet?: string;
    version?: string;
    supportsUpsert: boolean;
    sheetOrderIds?: string[];
  };
  telegramConfigured: boolean;
}

function buildReport(
  ordersRes: { count: number; sync: { cloudSynced: boolean; postgresTableReady: boolean; source: string; lastSyncedAt: string | null; error?: string } },
  catalogRes: { count: number; sync: { cloudSynced: boolean; source: string; lastSyncedAt: string | null; error?: string } },
  subsRes: { count: number; sync: { postgresSynced: boolean; storageSynced: boolean; lastSyncedAt: string | null; error?: string } },
  sheetsHealth: Awaited<ReturnType<typeof checkGoogleSheetsHealth>>
): StudioSyncReport {
  const cloudCoreHealthy =
    ordersRes.sync.cloudSynced &&
    catalogRes.sync.cloudSynced &&
    (subsRes.sync.postgresSynced || subsRes.sync.storageSynced);

  const sheetsHealthy = sheetsHealth.success;
  const overall: StudioSyncReport['overall'] =
    cloudCoreHealthy && sheetsHealthy
      ? 'healthy'
      : cloudCoreHealthy || sheetsHealthy
      ? 'degraded'
      : 'offline';

  let summary = 'All studio channels are synced live.';
  if (overall === 'degraded') {
    const gaps: string[] = [];
    if (!ordersRes.sync.cloudSynced) gaps.push('Orders storage');
    if (!catalogRes.sync.cloudSynced) gaps.push('Catalog storage');
    if (!subsRes.sync.postgresSynced && !subsRes.sync.storageSynced) gaps.push('Subscribers');
    if (!sheetsHealthy) gaps.push('Google Sheets webhook');
    summary = gaps.length > 0 ? `Attention needed on ${gaps.join(', ')}.` : 'Partial cloud sync active.';
  } else if (overall === 'offline') {
    summary = 'Cloud sync unreachable. Running on local fallback until connection restores.';
  }

  const supportsUpsert = Boolean(
    sheetsHealth.capabilities?.includes('upsert_order') ||
      sheetsHealth.capabilities?.includes('update_status')
  );

  return {
    checkedAt: new Date().toISOString(),
    overall,
    summary,
    orders: {
      count: ordersRes.count,
      cloudSynced: ordersRes.sync.cloudSynced,
      postgresTableReady: ordersRes.sync.postgresTableReady,
      source: ordersRes.sync.source,
      lastSyncedAt: ordersRes.sync.lastSyncedAt,
      error: ordersRes.sync.error,
    },
    catalog: {
      count: catalogRes.count,
      cloudSynced: catalogRes.sync.cloudSynced,
      source: catalogRes.sync.source,
      lastSyncedAt: catalogRes.sync.lastSyncedAt,
      error: catalogRes.sync.error,
    },
    subscribers: {
      count: subsRes.count,
      postgresSynced: subsRes.sync.postgresSynced,
      storageSynced: subsRes.sync.storageSynced,
      lastSyncedAt: subsRes.sync.lastSyncedAt,
      error: subsRes.sync.error,
    },
    sheets: {
      healthy: sheetsHealthy,
      message: sheetsHealth.message,
      spreadsheet: sheetsHealth.spreadsheet,
      version: sheetsHealth.version,
      supportsUpsert,
      sheetOrderIds: sheetsHealth.sheetOrderIds,
    },
    telegramConfigured: Boolean(
      process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_IDS
    ),
  };
}

export async function GET() {
  try {
    const [ordersData, catalogData, subsData, sheetsHealth] = await Promise.all([
      getAllOrdersWithMeta(),
      getAllAdminProductsWithMetaAsync(),
      getAllSubscribersWithMetaAsync(),
      checkGoogleSheetsHealth(),
    ]);

    const report = buildReport(
      { count: ordersData.orders.length, sync: ordersData.sync },
      { count: catalogData.products.length, sync: catalogData.sync },
      { count: subsData.subscribers.length, sync: subsData.sync },
      sheetsHealth
    );

    return NextResponse.json(
      { success: true, report },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Sync diagnostic failed.';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST() {
  try {
    const [ordersReconciled, catalogMeta, subsReconciled, sheetsHealth] =
      await Promise.all([
        forceReconcileOrdersToCloud(),
        forceReconcileCatalogToCloud(),
        forceReconcileSubscribersToCloud(),
        checkGoogleSheetsHealth(),
      ]);

    const catalogData = await getAllAdminProductsWithMetaAsync();

    // Revalidate all storefront routes so catalog edits reflect immediately
    try {
      revalidatePath('/');
      revalidatePath('/shop');
      revalidatePath('/drop-001');
      revalidatePath('/shop/[slug]', 'page');
    } catch {
      // Ignore revalidation errors outside request lifecycle
    }

    const report = buildReport(
      ordersReconciled,
      { count: catalogData.products.length, sync: catalogMeta },
      subsReconciled,
      sheetsHealth
    );

    return NextResponse.json(
      { success: true, revalidated: true, report },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Cloud sync reconciliation failed.';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
