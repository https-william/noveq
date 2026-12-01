'use client';

import React from 'react';
import {
  Activity,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  ShoppingBag,
  TrendingUp,
  Layers,
  Package,
  Info,
} from 'lucide-react';
import { Order } from '@/types/commerce';
import { GOOGLE_SHEETS_CONFIG } from '@/config/siteSettings';
import { SheetsSubTab } from './adminUtils';

interface AdminSheetsTabProps {
  orders: Order[];
  sheetsSubTab: SheetsSubTab;
  webhookStatus: 'idle' | 'testing' | 'healthy' | 'error';
  webhookMessage: string;
  sheetOrderIds?: string[];
  supportsUpsert?: boolean;
  isSyncingAll: boolean;
  syncSummary: { total: number; succeeded: number; failed: number } | null;
  syncingOrderId: string | null;
  orderSyncFeedback: Record<string, { success: boolean; message: string }>;
  iframeKey: number;
  onSubTabChange: (tab: SheetsSubTab) => void;
  onTestWebhook: () => void;
  onSyncAllOrders: () => void;
  onSyncSingleOrder: (orderId: string) => void;
  onReloadIframe: () => void;
  onDismissWebhook: () => void;
  onDismissSyncSummary: () => void;
}

export function AdminSheetsTab({
  orders,
  sheetsSubTab,
  webhookStatus,
  webhookMessage,
  sheetOrderIds,
  supportsUpsert = false,
  isSyncingAll,
  syncSummary,
  syncingOrderId,
  orderSyncFeedback,
  iframeKey,
  onSubTabChange,
  onTestWebhook,
  onSyncAllOrders,
  onSyncSingleOrder,
  onReloadIframe,
  onDismissWebhook,
  onDismissSyncSummary,
}: AdminSheetsTabProps) {
  const sheetIdSet = new Set(sheetOrderIds || []);

  return (
    <div className="bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-2xl space-y-6 p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[var(--hairline)]">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-editorial text-2xl font-normal text-[var(--ink-primary)] text-balance">
              Books &amp; Google Sheets
            </h2>
            <span
              className={`px-2.5 py-0.5 text-[11px] font-medium rounded-full border ${
                webhookStatus === 'error'
                  ? 'bg-red-50 text-red-900 border-red-200/90'
                  : 'bg-emerald-50 text-emerald-900 border-emerald-200/90'
              }`}
            >
              {webhookStatus === 'error'
                ? 'Connection Issue'
                : supportsUpsert
                ? 'Webhook v2 · Upsert Ready'
                : 'Webhook Connected'}
            </span>
          </div>
          <p className="text-xs text-[var(--ink-muted)] mt-1 max-w-2xl text-pretty">
            Inspect Orders, P&amp;L Balance Sheet, and Summary tabs or audit individual order sync status in one view.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onTestWebhook}
            disabled={webhookStatus === 'testing'}
            className="studio-btn studio-btn--action"
          >
            {webhookStatus === 'testing' ? (
              <RefreshCw className="w-3.5 h-3.5 text-[var(--ink-muted)] animate-spin" />
            ) : (
              <Activity className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
            )}
            <span>
              {webhookStatus === 'testing' ? 'Checking...' : 'Check Connection'}
            </span>
          </button>

          <button
            type="button"
            onClick={onSyncAllOrders}
            disabled={isSyncingAll}
            className="studio-btn studio-btn--primary"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isSyncingAll ? 'animate-spin' : ''}`}
            />
            <span>{isSyncingAll ? 'Syncing...' : 'Sync All Orders'}</span>
          </button>

          <a
            href={GOOGLE_SHEETS_CONFIG.spreadsheetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="studio-btn studio-btn--subtle"
          >
            <span>Open Full Sheet</span>
            <ExternalLink className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
          </a>
        </div>
      </div>

      {webhookStatus !== 'idle' && (
        <div
          role="status"
          className={`p-3.5 rounded-xl border text-xs flex items-start justify-between gap-3 ${
            webhookStatus === 'healthy'
              ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
              : webhookStatus === 'error'
              ? 'bg-red-50/90 border-red-200 text-red-950'
              : 'bg-amber-50/90 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex items-start gap-2">
            {webhookStatus === 'healthy' && (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            )}
            {webhookStatus === 'error' && (
              <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
            )}
            {webhookStatus === 'testing' && (
              <RefreshCw className="w-4 h-4 animate-spin text-amber-700 shrink-0 mt-0.5" />
            )}
            <span className="font-mono leading-relaxed">{webhookMessage}</span>
          </div>
          <button
            type="button"
            onClick={onDismissWebhook}
            className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] text-[11px] underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {syncSummary && (
        <div
          role="status"
          className="p-3.5 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-xl text-xs flex items-center justify-between gap-3"
        >
          <span className="font-medium text-[var(--ink-primary)] tabular-nums">
            Sync finished:{' '}
            <span className="text-emerald-800">{syncSummary.succeeded}</span>{' '}
            synced
            {syncSummary.failed > 0 && (
              <span className="text-red-800">
                , {syncSummary.failed} failed
              </span>
            )}{' '}
            out of {syncSummary.total} orders.
          </span>
          <button
            type="button"
            onClick={onDismissSyncSummary}
            className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] underline cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-xl scroll-fade-x">
          {[
            { id: 'orders' as const, label: 'Orders Sheet', icon: ShoppingBag },
            { id: 'pnl' as const, label: 'P&L Balance Sheet', icon: TrendingUp },
            { id: 'summary' as const, label: 'Summary Totals', icon: Layers },
            {
              id: 'sync' as const,
              label: `Sync Audit (${orders.length})`,
              icon: RefreshCw,
            },
          ].map((subTab) => {
            const Icon = subTab.icon;
            const isCurrent = sheetsSubTab === subTab.id;
            return (
              <button
                key={subTab.id}
                type="button"
                onClick={() => onSubTabChange(subTab.id)}
                className={`press-tactile inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-[background-color,color,transform] duration-[140ms] ease-[cubic-bezier(0.23,1,0.32,1)] whitespace-nowrap min-h-[36px] cursor-pointer ${
                  isCurrent
                    ? 'bg-[var(--ink-primary)] text-[var(--surface-elevated)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-raised)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{subTab.label}</span>
              </button>
            );
          })}
        </div>

        {(sheetsSubTab === 'orders' ||
          sheetsSubTab === 'pnl' ||
          sheetsSubTab === 'summary') && (
          <div className="flex items-center gap-2 shrink-0 py-1">
            <button
              type="button"
              onClick={onReloadIframe}
              className="studio-btn studio-btn--subtle min-h-[34px] py-1.5 px-3 text-[11px]"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reload</span>
            </button>
            <a
              href={
                sheetsSubTab === 'orders'
                  ? GOOGLE_SHEETS_CONFIG.tabs.orders.url
                  : sheetsSubTab === 'pnl'
                  ? GOOGLE_SHEETS_CONFIG.tabs.pnl.url
                  : GOOGLE_SHEETS_CONFIG.tabs.summary.url
              }
              target="_blank"
              rel="noopener noreferrer"
              className="studio-btn studio-btn--action min-h-[34px] py-1.5 px-3 text-[11px]"
            >
              <span>Open in Google Sheets</span>
              <ExternalLink className="w-3 h-3 text-[var(--ink-muted)]" />
            </a>
          </div>
        )}
      </div>

      {/* Embedded Sheet Frames */}
      {sheetsSubTab !== 'sync' ? (
        <div className="space-y-2.5">
          <div className="w-full h-[640px] border border-[var(--hairline)] rounded-2xl overflow-hidden bg-[var(--surface-elevated)] relative">
            <iframe
              key={`${sheetsSubTab}-frame-${iframeKey}`}
              src={`https://docs.google.com/spreadsheets/d/${GOOGLE_SHEETS_CONFIG.spreadsheetId}/edit?rm=minimal&gid=${GOOGLE_SHEETS_CONFIG.tabs[sheetsSubTab].gid}#gid=${GOOGLE_SHEETS_CONFIG.tabs[sheetsSubTab].gid}`}
              title={`NOVEQ ${sheetsSubTab} Google Sheet`}
              className="w-full h-full border-0"
              allow="clipboard-read; clipboard-write"
            />
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[var(--ink-muted)] px-1">
            <Info className="w-3.5 h-3.5 shrink-0 text-[var(--ink-faint)]" />
            <span>
              Your ledger is private to your Google account. If your browser blocks embedded Google cookies, use Open in Google Sheets above.
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {!supportsUpsert && (
            <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/90 text-xs text-amber-950 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Running Apps Script v1. Paste the updated script from{' '}
                <code className="font-mono text-[11px]">
                  scripts/google-apps-script-sync.js
                </code>{' '}
                into Extensions → Apps Script and redeploy to enable automatic duplicate prevention and live status updates in Sheets.
              </p>
            </div>
          )}

          {orders.length === 0 ? (
            <div className="py-16 text-center text-xs text-[var(--ink-muted)] space-y-2 border border-dashed border-[var(--hairline-strong)] rounded-2xl bg-[var(--surface-sunken)]">
              <Package className="w-7 h-7 text-[var(--ink-faint)] mx-auto" />
              <p className="font-medium text-[var(--ink-primary)] text-sm">
                No orders to audit yet
              </p>
              <p>Orders placed online or logged offline appear here for sheet verification.</p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-[var(--hairline)] rounded-2xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--hairline)] text-[var(--ink-muted)] font-medium text-[11px] bg-[var(--surface-sunken)]">
                    <th className="p-3.5">Order ID</th>
                    <th className="p-3.5">Date</th>
                    <th className="p-3.5">Client</th>
                    <th className="p-3.5">Pairs</th>
                    <th className="p-3.5 text-right">Total (₦)</th>
                    <th className="p-3.5">Sheet Status</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)] bg-[var(--surface-elevated)]">
                  {orders.map((order) => {
                    const feedback = orderSyncFeedback[order.id];
                    const isSyncing = syncingOrderId === order.id;
                    const verifiedInSheet = sheetIdSet.has(order.id);
                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-[var(--surface-sunken)] transition-colors"
                      >
                        <td className="p-3.5 font-mono font-medium text-[var(--ink-primary)] tabular-nums">
                          {order.id}
                        </td>
                        <td className="p-3.5 text-[var(--ink-muted)] font-mono text-[11px] tabular-nums">
                          {new Date(order.createdAt).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="p-3.5">
                          <div className="font-medium text-[var(--ink-primary)]">
                            {order.customer.fullName}
                          </div>
                          <div className="text-[11px] font-mono text-[var(--ink-muted)]">
                            {order.customer.phone}
                          </div>
                        </td>
                        <td className="p-3.5 text-[11px] text-[var(--ink-secondary)]">
                          {order.items.map((i, idx) => (
                            <div key={idx}>
                              {i.product.name} ({i.selectedSize}) × {i.quantity}
                            </div>
                          ))}
                        </td>
                        <td className="p-3.5 text-right font-mono font-medium text-[var(--ink-primary)] tabular-nums">
                          ₦{order.total.toLocaleString()}
                        </td>
                        <td className="p-3.5">
                          {feedback ? (
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-mono ${
                                feedback.success
                                  ? 'text-emerald-800 font-medium'
                                  : 'text-red-800'
                              }`}
                            >
                              {feedback.success ? (
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              ) : (
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              )}
                              <span>{feedback.message}</span>
                            </span>
                          ) : verifiedInSheet ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>In Sheet</span>
                            </span>
                          ) : (
                            <span className="text-[11px] font-mono text-[var(--ink-muted)]">
                              {sheetOrderIds ? 'Not in Sheet' : 'Ready to sync'}
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => onSyncSingleOrder(order.id)}
                            disabled={isSyncing}
                            className="studio-btn studio-btn--action min-h-[34px] py-1 px-3 text-[11px]"
                          >
                            <RefreshCw
                              className={`w-3 h-3 ${
                                isSyncing ? 'animate-spin' : ''
                              }`}
                            />
                            <span>{isSyncing ? 'Syncing' : 'Sync'}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
