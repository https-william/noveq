import { Order } from '@/types/commerce';
import {
  generateCustomerReceiptHtml,
  generateAdminOrderAlertHtml,
} from '@/services/emailService';

export const DEFAULT_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbxcQXNnv9doCYG96BpFJb1LMcMvqz-rI7TEqWAEs4DKq75-F2ZVsJID-_1a7BrUqlDk/exec';

export interface GoogleSheetsSyncResult {
  success: boolean;
  status: number;
  message: string;
  orderNo?: string;
  updated?: boolean;
  data?: unknown;
}

export interface GoogleSheetsHealthResult {
  success: boolean;
  status: number;
  message: string;
  spreadsheet?: string;
  version?: string;
  capabilities?: string[];
  sheetOrderIds?: string[];
  sheets?: Array<{ name: string; id: number; rows: number }>;
  data?: unknown;
}

const REQUEST_TIMEOUT_MS = 10_000;

function resolveWebhookUrl(customWebhookUrl?: string): string {
  const trimmedCustom = customWebhookUrl?.trim();
  if (trimmedCustom) return trimmedCustom;
  return (process.env.GOOGLE_SHEETS_WEBHOOK_URL || DEFAULT_WEBHOOK_URL).trim();
}

function isHtmlPayload(raw: string, contentType: string | null): boolean {
  const ct = (contentType || '').toLowerCase();
  const snippet = raw.trim().slice(0, 120).toLowerCase();
  return (
    ct.includes('text/html') ||
    snippet.startsWith('<!doctype') ||
    snippet.startsWith('<html')
  );
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      redirect: 'follow',
      cache: 'no-store',
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

function formatReadableStatus(status: Order['status']): string {
  switch (status) {
    case 'paid':
      return 'Paid';
    case 'sourcing':
    case 'processing':
      return 'In Studio';
    case 'out for delivery':
    case 'shipped':
      return 'Out for Delivery';
    case 'delivered':
      return 'Delivered';
    case 'cancelled':
      return 'Cancelled';
    default:
      return 'Pending';
  }
}

/**
 * Format order into Google Sheets payload matching the Orders tab
 */
function formatOrderPayload(
  order: Order,
  options?: { action?: 'upsert_order' | 'update_status'; sendEmails?: boolean }
) {
  const dateStr = new Date(order.createdAt).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const fullAddress = [
    order.customer.address,
    order.customer.city,
    order.customer.state,
  ]
    .filter(Boolean)
    .join(', ');

  const shouldSendEmails = options?.sendEmails ?? false;

  return {
    action: options?.action || 'upsert_order',
    orderNo: order.id,
    orderId: order.id,
    dateReceived: dateStr,
    createdAt: order.createdAt,
    customerName: order.customer.fullName,
    customer: {
      fullName: order.customer.fullName,
      phone: order.customer.phone,
      email: order.customer.email,
      address: order.customer.address,
      city: order.customer.city,
      state: order.customer.state,
      deliveryNotes: order.customer.deliveryNotes,
    },
    phone: order.customer.phone,
    address: fullAddress,
    items: order.items.map((item) => ({
      name: item.product.name,
      selectedColour: item.selectedColour || item.product.colour,
      colour: item.selectedColour || item.product.colour,
      selectedSize: item.selectedSize.replace(/^EU\s*/i, ''),
      size: item.selectedSize.replace(/^EU\s*/i, ''),
      quantity: item.quantity,
      price: item.product.price,
    })),
    total: order.total,
    orderStatus: formatReadableStatus(order.status),
    status: order.status,
    paymentStatus: order.payment.status,
    payment: {
      provider: order.payment.provider,
      status: order.payment.status,
      reference: order.payment.reference,
    },
    sendNotificationEmails: shouldSendEmails,
    recipientEmail: shouldSendEmails ? order.customer.email : '',
    emailSubject: shouldSendEmails
      ? `Order Confirmed: ${order.id} | NOVEQ Drop 001`
      : '',
    customerHtml: shouldSendEmails ? generateCustomerReceiptHtml(order) : '',
    adminHtml: shouldSendEmails ? generateAdminOrderAlertHtml(order) : '',
  };
}

/**
 * Read-only health check via GET to Apps Script (never creates rows or triggers emails).
 */
export async function checkGoogleSheetsHealth(
  customWebhookUrl?: string
): Promise<GoogleSheetsHealthResult> {
  const webhookUrl = resolveWebhookUrl(customWebhookUrl);
  if (!webhookUrl) {
    return {
      success: false,
      status: 0,
      message: 'No Google Sheets webhook URL configured.',
    };
  }

  try {
    const response = await fetchWithTimeout(webhookUrl, { method: 'GET' });
    const rawText = await response.text();

    if (isHtmlPayload(rawText, response.headers.get('content-type'))) {
      return {
        success: false,
        status: response.status,
        message:
          'Google Apps Script returned an HTML sign-in or error page. Re-deploy with "Execute as: Me" and "Who has access: Anyone".',
      };
    }

    let json: {
      status?: string;
      message?: string;
      spreadsheet?: string;
      version?: string;
      capabilities?: string[];
      orderIds?: string[];
      sheets?: Array<{ name: string; id: number; rows: number }>;
    } | null = null;

    try {
      json = JSON.parse(rawText);
    } catch {
      return {
        success: false,
        status: response.status,
        message: `Webhook returned non-JSON output (HTTP ${response.status}).`,
      };
    }

    if (!response.ok || json?.status === 'error') {
      return {
        success: false,
        status: response.status,
        message: json?.message || `HTTP ${response.status} from Google Sheets webhook.`,
        data: json,
      };
    }

    return {
      success: true,
      status: response.status,
      message: json?.message || 'Google Sheets webhook is live.',
      spreadsheet: json?.spreadsheet,
      version: json?.version || '1.0',
      capabilities: Array.isArray(json?.capabilities) ? json.capabilities : ['ping'],
      sheetOrderIds: Array.isArray(json?.orderIds) ? json.orderIds : undefined,
      sheets: Array.isArray(json?.sheets) ? json.sheets : undefined,
      data: json,
    };
  } catch (error: unknown) {
    const errMessage =
      error instanceof Error
        ? error.name === 'AbortError'
          ? 'Google Sheets webhook timed out after 10 seconds.'
          : error.message
        : String(error);
    return {
      success: false,
      status: 0,
      message: `Connection failed: ${errMessage}`,
    };
  }
}

/**
 * Real-time order sync to Google Sheets.
 * Validates JSON response and rejects HTML login/permission pages.
 */
export async function syncOrderToGoogleSheets(
  order: Order,
  customWebhookUrl?: string,
  options?: { sendEmails?: boolean }
): Promise<GoogleSheetsSyncResult> {
  const webhookUrl = resolveWebhookUrl(customWebhookUrl);
  if (!webhookUrl) {
    return {
      success: false,
      status: 0,
      message: 'No Google Sheets webhook URL configured.',
    };
  }

  try {
    const payload = formatOrderPayload(order, {
      action: 'upsert_order',
      sendEmails: options?.sendEmails ?? false,
    });

    const response = await fetchWithTimeout(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const rawText = await response.text();

    if (isHtmlPayload(rawText, response.headers.get('content-type'))) {
      return {
        success: false,
        status: response.status,
        message:
          'Apps Script returned an HTML page instead of JSON. Check Web App deployment permissions.',
      };
    }

    let json: { status?: string; message?: string; updated?: boolean } | null = null;
    try {
      json = JSON.parse(rawText);
    } catch {
      return {
        success: false,
        status: response.status,
        message: `Unexpected non-JSON response (HTTP ${response.status}).`,
      };
    }

    if (json && json.status === 'error') {
      return {
        success: false,
        status: response.status,
        message: json.message || 'Webhook rejected order payload.',
        data: json,
      };
    }

    if (response.ok) {
      return {
        success: true,
        status: response.status,
        message: json?.message || `Order ${order.id} synced to Google Sheets.`,
        orderNo: order.id,
        updated: Boolean(json?.updated),
        data: json,
      };
    }

    return {
      success: false,
      status: response.status,
      message: `HTTP ${response.status}: ${rawText.slice(0, 120)}`,
    };
  } catch (error: unknown) {
    const errMessage =
      error instanceof Error
        ? error.name === 'AbortError'
          ? 'Google Sheets sync timed out.'
          : error.message
        : String(error);
    return {
      success: false,
      status: 0,
      message: errMessage,
    };
  }
}

/**
 * Sync an order status change to Google Sheets ONLY when the deployed Apps Script
 * supports in-place status updates (v2+), preventing duplicate rows on v1 scripts.
 */
export async function syncOrderStatusToGoogleSheetsIfSupported(
  order: Order,
  customWebhookUrl?: string
): Promise<{ synced: boolean; skipped?: boolean; message: string }> {
  const health = await checkGoogleSheetsHealth(customWebhookUrl);
  if (!health.success) {
    return { synced: false, message: health.message };
  }

  const supportsUpsert = Boolean(
    health.capabilities?.includes('update_status') ||
      health.capabilities?.includes('upsert_order')
  );

  if (!supportsUpsert) {
    return {
      synced: false,
      skipped: true,
      message:
        'Saved in cloud. Redeploy Apps Script v2 to auto-update order status rows in Sheets without duplicates.',
    };
  }

  const webhookUrl = resolveWebhookUrl(customWebhookUrl);
  try {
    const payload = formatOrderPayload(order, {
      action: 'update_status',
      sendEmails: false,
    });
    const response = await fetchWithTimeout(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const rawText = await response.text();
    if (isHtmlPayload(rawText, response.headers.get('content-type'))) {
      return { synced: false, message: 'Apps Script returned HTML instead of JSON.' };
    }
    const json = JSON.parse(rawText);
    if (response.ok && json?.status !== 'error') {
      return {
        synced: true,
        message: json?.message || `Status updated in Google Sheets for ${order.id}.`,
      };
    }
    return { synced: false, message: json?.message || `HTTP ${response.status}` };
  } catch (err) {
    return {
      synced: false,
      message: err instanceof Error ? err.message : 'Status sync failed.',
    };
  }
}

/**
 * Ping test to verify Google Sheets Webhook availability and health.
 */
export async function testGoogleSheetsWebhook(
  customWebhookUrl?: string
): Promise<GoogleSheetsHealthResult> {
  // Prefer read-only GET first so we also retrieve spreadsheet metadata & orderIds
  const getCheck = await checkGoogleSheetsHealth(customWebhookUrl);
  if (!getCheck.success) {
    return getCheck;
  }

  const webhookUrl = resolveWebhookUrl(customWebhookUrl);
  try {
    const response = await fetchWithTimeout(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'ping', test: true }),
    });

    const rawText = await response.text();
    if (isHtmlPayload(rawText, response.headers.get('content-type'))) {
      return {
        success: false,
        status: response.status,
        message:
          'POST webhook returned an HTML sign-in page. Check Apps Script deployment access.',
      };
    }

    const json = JSON.parse(rawText);
    if (!response.ok || json?.status === 'error') {
      return {
        success: false,
        status: response.status,
        message: json?.message || `POST ping failed with HTTP ${response.status}.`,
        data: json,
      };
    }

    return {
      ...getCheck,
      success: true,
      message: json?.message || getCheck.message,
    };
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : String(error);
    return {
      success: false,
      status: 0,
      message: `POST ping failed: ${errMessage}`,
    };
  }
}
