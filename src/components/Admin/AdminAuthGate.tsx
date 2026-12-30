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
    <div className="studio-theme min-h-screen bg-[var(--surface-canvas)] text-[var(--ink-primary)] flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-[400px] w-full bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-[14px] p-7 sm:p-8 shadow-[var(--shadow-gate)] space-y-6">
        <div className="space-y-3 text-center">
          <div className="inline-flex items-center justify-center w-10 h-10 bg-[var(--ink-primary)] text-[var(--bone)] rounded-[10px] mx-auto">
            <Lock className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-[-0.02em] text-[var(--ink-primary)] text-balance">
              NOVEQ Studio
            </h1>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed text-pretty">
              Sign in to manage orders, inventory, waitlists, and store sync.
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 text-left">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-[var(--ink-primary)]"
            >
              Studio password
            </label>
            <input
              id="admin-password"
              type="password"
              value={passwordInput}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-[var(--surface-raised)] border border-[var(--hairline-strong)] rounded-[9px] focus:outline-none focus:border-[var(--ink-primary)] focus:bg-[var(--surface-elevated)] font-mono text-[var(--ink-primary)] min-h-[44px] transition-[border-color,background-color] duration-[140ms]"
              autoFocus
            />
          </div>

          {authError && (
            <div
              role="alert"
              className="px-3.5 py-2.5 bg-red-50 border border-red-200 text-red-900 text-xs rounded-[9px] leading-relaxed"
            >
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || !passwordInput.trim()}
            className="press-tactile w-full px-4 py-2.5 bg-[var(--ink-primary)] text-[var(--surface-elevated)] text-sm font-medium hover:bg-[var(--ink-secondary)] transition-[background-color,transform] duration-[160ms] ease-[cubic-bezier(0.23,1,0.32,1)] rounded-[9px] min-h-[44px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>Checking access...</span>
              </>
            ) : (
              <>
                <span>Enter studio</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <p className="text-[11px] text-[var(--ink-faint)] text-center pt-3 border-t border-[var(--hairline)]">
          Protected NOVEQ operations workspace
        </p>
      </div>
    </div>
  );
}
