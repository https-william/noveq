'use client';

import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Cloud,
  FileSpreadsheet,
  Layers,
  Users,
  Bot,
  X,
} from 'lucide-react';
import type { StudioSyncReport } from '@/app/api/admin/sync/route';
import { formatRelativeSyncTime } from './adminUtils';

interface AdminSyncHealthPanelProps {
  report: StudioSyncReport | null;
  isReconciling: boolean;
  onReconcileNow: () => void;
  onClose: () => void;
}

export function AdminSyncHealthPanel({
  report,
  isReconciling,
  onReconcileNow,
  onClose,
}: AdminSyncHealthPanelProps) {
  if (!report) return null;

  const channels = [
    {
      label: 'Orders Cloud',
      icon: Cloud,
      ok: report.orders.cloudSynced,
      metric: `${report.orders.count} orders`,
      detail: report.orders.cloudSynced
        ? report.orders.postgresTableReady
          ? 'Supabase Storage + Postgres live'
          : 'Supabase Storage live (run schema.sql for Postgres realtime)'
        : report.orders.error || 'Local fallback active',
    },
    {
      label: 'Catalog Cloud',
      icon: Layers,
      ok: report.catalog.cloudSynced,
      metric: `${report.catalog.count} styles`,
      detail: report.catalog.cloudSynced
        ? 'Authoritative cloud catalog synced to storefront'
        : report.catalog.error || 'Using local disk fallback',
    },
    {
      label: 'Subscribers',
      icon: Users,
      ok: report.subscribers.postgresSynced || report.subscribers.storageSynced,
      metric: `${report.subscribers.count} contacts`,
      detail: report.subscribers.postgresSynced
        ? 'Supabase Postgres + Storage backup live'
        : report.subscribers.storageSynced
        ? 'Supabase Storage backup live'
        : report.subscribers.error || 'Local fallback active',
    },
    {
      label: 'Google Sheets',
      icon: FileSpreadsheet,
      ok: report.sheets.healthy,
      metric: report.sheets.healthy
        ? report.sheets.supportsUpsert
          ? 'Webhook v2'
          : 'Webhook v1'
        : 'Offline',
      detail: report.sheets.healthy
        ? report.sheets.supportsUpsert
          ? `${report.sheets.spreadsheet || 'NOVEQ'} · In-place updates ready`
          : `${report.sheets.spreadsheet || 'NOVEQ'} · Live (deploy v2 for status sync)`
        : report.sheets.message,
    },
    {
      label: 'Telegram Bot',
      icon: Bot,
      ok: report.telegramConfigured,
      metric: report.telegramConfigured ? 'Configured' : 'Not set',
      detail: report.telegramConfigured
        ? 'Order alerts and Bot Studio commands enabled'
        : 'Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_IDS in env',
    },
  ];

  return (
    <div className="p-1.5 rounded-[24px] bg-[var(--surface-sunken)] border border-[var(--hairline)]">
      <div className="bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-[18px] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--hairline)]">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-medium text-[var(--ink-primary)]">
                Studio Sync Diagnostics
              </h2>
              <span
                className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                  report.overall === 'healthy'
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200/90'
                    : report.overall === 'degraded'
                    ? 'bg-amber-50 text-amber-900 border-amber-200/90'
                    : 'bg-red-50 text-red-900 border-red-200/90'
                }`}
              >
                {report.overall === 'healthy'
                  ? 'All Channels Synced'
                  : report.overall === 'degraded'
                  ? 'Partial Sync'
                  : 'Sync Offline'}
              </span>
              <span className="text-[11px] font-mono text-[var(--ink-faint)] tabular-nums">
                Checked {formatRelativeSyncTime(report.checkedAt)}
              </span>
            </div>
            <p className="text-xs text-[var(--ink-muted)]">{report.summary}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onReconcileNow}
              disabled={isReconciling}
              className="studio-btn studio-btn--primary"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isReconciling ? 'animate-spin' : ''}`}
              />
              <span>
                {isReconciling ? 'Reconciling...' : 'Reconcile & Sync Now'}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sync diagnostics"
              className="press-tactile p-2 rounded-full hover:bg-[var(--surface-hover)] text-[var(--ink-muted)] cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {channels.map((ch) => {
            const Icon = ch.icon;
            return (
              <div
                key={ch.label}
                className="p-3 rounded-xl bg-[var(--surface-sunken)] border border-[var(--hairline)] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-primary)]">
                    <Icon className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                    <span>{ch.label}</span>
                  </span>
                  {ch.ok ? (
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-emerald-700 shrink-0"
                      aria-label="Healthy"
                    />
                  ) : (
                    <AlertTriangle
                      className="w-3.5 h-3.5 text-amber-700 shrink-0"
                      aria-label="Needs attention"
                    />
                  )}
                </div>
                <div className="text-xs font-mono font-medium text-[var(--ink-primary)] tabular-nums">
                  {ch.metric}
                </div>
                <p className="text-[11px] text-[var(--ink-muted)] leading-snug text-pretty">
                  {ch.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
