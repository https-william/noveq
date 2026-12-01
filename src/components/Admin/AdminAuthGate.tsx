'use client';

import React from 'react';
import { Lock, ArrowRight, RefreshCw } from 'lucide-react';

interface AdminAuthGateProps {
  passwordInput: string;
  authError: string | null;
  isSubmitting?: boolean;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function AdminAuthGate({
  passwordInput,
  authError,
  isSubmitting = false,
  onPasswordChange,
  onSubmit,
}: AdminAuthGateProps) {
  return (
    <div className="min-h-screen bg-[var(--surface-canvas)] text-[var(--ink-primary)] flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-md w-full p-1.5 rounded-[28px] bg-[var(--surface-sunken)] border border-[var(--hairline)] shadow-[0_14px_44px_-18px_rgba(42,27,21,0.14)]">
        <div className="bg-[var(--surface-elevated)] border border-[var(--hairline)] p-8 sm:p-10 rounded-[22px] space-y-6 text-center">
          <div className="space-y-2.5">
            <div className="inline-flex items-center justify-center w-11 h-11 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-full mb-1">
              <Lock
                className="w-4 h-4 text-[var(--ink-secondary)]"
                aria-hidden="true"
              />
            </div>
            <span className="block text-xs text-[var(--ink-muted)] font-medium">
              Lagos Operations
            </span>
            <h1 className="font-editorial text-3xl font-normal tracking-tight text-[var(--ink-primary)] text-balance">
              NOVEQ Studio Command
            </h1>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed text-pretty mx-auto">
              Sign in with your studio password to manage live orders, EU 34 to 44 inventory, waitlists, Google Sheets, and your Telegram bot.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4 text-left">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5"
              >
                Studio Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={passwordInput}
                onChange={(e) => onPasswordChange(e.target.value)}
                placeholder="Enter studio password"
                autoComplete="current-password"
                className="w-full px-4 py-3 text-sm bg-[var(--surface-sunken)] border border-[var(--hairline-strong)] rounded-xl focus:outline-none focus:border-[var(--ink-primary)] font-mono text-[var(--ink-primary)] min-h-[46px] transition-[border-color,background-color] duration-[150ms]"
                autoFocus
              />
            </div>

            {authError && (
              <div
                role="alert"
                className="p-3 bg-red-50/90 border border-red-200/90 text-red-900 text-xs rounded-xl leading-relaxed"
              >
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !passwordInput.trim()}
              className="group press-tactile w-full pl-6 pr-2 py-2 bg-[var(--ink-primary)] text-[var(--surface-elevated)] text-xs font-medium hover:bg-[var(--ink-secondary)] transition-[background-color,transform] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] rounded-full focus-dark min-h-[48px] flex items-center justify-between cursor-pointer disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Checking access...' : 'Enter Studio'}</span>
              <span className="w-8 h-8 rounded-full bg-[var(--surface-elevated)] text-[var(--ink-primary)] flex items-center justify-center transition-transform duration-[200ms] ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5">
                {isSubmitting ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </span>
            </button>
          </form>

          <div className="text-[11px] text-[var(--ink-faint)] border-t border-[var(--hairline)] pt-4">
            Protected NOVEQ management workspace · Cloud and Sheets sync enabled
          </div>
        </div>
      </div>
    </div>
  );
}
