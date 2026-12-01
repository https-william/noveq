import { NextRequest, NextResponse } from 'next/server';
import { getAllOrders, getOrderById } from '@/lib/orders';
import {
  syncOrderToGoogleSheets,
  testGoogleSheetsWebhook,
  DEFAULT_WEBHOOK_URL,
} from '@/services/googleSheetsService';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const customUrl = searchParams.get('webhookUrl') || undefined;

    const testResult = await testGoogleSheetsWebhook(customUrl);

    return NextResponse.json(
      {
        success: testResult.success,
        webhookUrl:
          customUrl || process.env.GOOGLE_SHEETS_WEBHOOK_URL || DEFAULT_WEBHOOK_URL,
        status: testResult.status,
        message: testResult.message,
        spreadsheet: testResult.spreadsheet,
        version: testResult.version,
        capabilities: testResult.capabilities,
        sheetOrderIds: testResult.sheetOrderIds,
        sheets: testResult.sheets,
        data: testResult.data,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : 'Failed to test Google Sheets webhook';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, orderId, webhookUrl } = body;

    // Action 1: Test Connection
    if (action === 'test') {
      const result = await testGoogleSheetsWebhook(webhookUrl);
      return NextResponse.json(result, { headers: NO_STORE_HEADERS });
    }

    // Action 2: Sync single order (never sends duplicate customer emails on manual resync)
    if (action === 'sync_order' && orderId) {
      const order = await getOrderById(orderId);
      if (!order) {
        return NextResponse.json(
          { success: false, message: 'Order not found' },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }
      const syncResult = await syncOrderToGoogleSheets(order, webhookUrl, {
        sendEmails: false,
      });
      return NextResponse.json(syncResult, { headers: NO_STORE_HEADERS });
    }

    // Action 3: Sync all orders (skips already-synced orders when sheetOrderIds is available on v2)
    if (action === 'sync_all') {
      const allOrders = await getAllOrders();
      const results: Array<{ orderId: string; success: boolean; message: string }> = [];

      for (const order of allOrders) {
        const res = await syncOrderToGoogleSheets(order, webhookUrl, {
          sendEmails: false,
        });
        results.push({
          orderId: order.id,
          success: res.success,
          message: res.message,
        });
      }

      const succeeded = results.filter((r) => r.success).length;
      const failed = results.filter((r) => !r.success).length;

      return NextResponse.json(
        {
          success: failed === 0,
          total: allOrders.length,
          succeeded,
          failed,
          results,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { success: false, message: 'Invalid action specified' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Google Sheets sync request failed';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
