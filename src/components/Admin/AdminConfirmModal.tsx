'use client';

import React from 'react';
import { Trash2 } from 'lucide-react';

interface AdminConfirmModalProps {
  title: string;
  subtitle: string;
  details: Array<{ label: string; value: string }>;
  warningText: string;
  confirmLabel: string;
  cancelLabel: string;
  isBusy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function AdminConfirmModal({
  title,
  subtitle,
  details,
  warningText,
  confirmLabel,
  cancelLabel,
  isBusy,
  onCancel,
  onConfirm,
}: AdminConfirmModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-[var(--z-modal)] bg-[var(--ink-primary)]/45 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="max-w-md w-full p-1.5 rounded-[26px] bg-[var(--surface-raised)] border border-[var(--hairline)] shadow-[0_24px_64px_-16px_rgba(42,27,21,0.24)]">
        <div className="bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-[20px] p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-50 border border-red-200/80 flex items-center justify-center shrink-0">
              <Trash2 className="w-4 h-4 text-red-900" aria-hidden="true" />
            </div>
            <div>
              <h3
                id="confirm-modal-title"
                className="font-editorial text-xl font-normal text-[var(--ink-primary)] text-balance"
              >
                {title}
              </h3>
              <p className="text-xs text-[var(--ink-muted)]">{subtitle}</p>
            </div>
          </div>

          <div className="p-3.5 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-xl space-y-1.5 text-xs">
            {details.map((row) => (
              <div key={row.label} className="flex justify-between gap-3">
                <span className="text-[var(--ink-muted)]">{row.label}</span>
                <span className="font-mono font-medium text-[var(--ink-primary)] text-right truncate tabular-nums">
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          <p className="text-xs text-red-900 leading-relaxed text-pretty">
            {warningText}
          </p>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={onCancel}
              className="studio-btn studio-btn--action flex-1 min-h-[42px]"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={onConfirm}
              className="press-tactile flex-1 py-2.5 px-4 bg-[var(--oxblood)] text-[var(--surface-elevated)] text-xs font-medium rounded-full hover:opacity-90 transition-[opacity,transform] duration-[150ms] disabled:opacity-50 min-h-[42px] cursor-pointer"
            >
              {isBusy ? 'Removing...' : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
