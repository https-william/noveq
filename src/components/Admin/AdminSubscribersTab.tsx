'use client';

import React, { useMemo } from 'react';
import { Search, Check, Copy, Download, Mail, Trash2 } from 'lucide-react';
import { Subscriber } from '@/lib/subscribers';
import {
  SubscriberSegment,
  isNov27Subscriber,
  isRestockSubscriber,
  getRestockTargetLabel,
  getSourceDisplayLabel,
} from './adminUtils';

interface AdminSubscribersTabProps {
  subscribers: Subscriber[];
  searchQuery: string;
  segment: SubscriberSegment;
  copiedId: string | null;
  copiedAllEmails: boolean;
  onSearchChange: (q: string) => void;
  onSegmentChange: (segment: SubscriberSegment) => void;
  onCopyEmail: (text: string, id: string) => void;
  onCopyFilteredEmails: (list: Subscriber[]) => void;
  onExportFilteredCSV: (list: Subscriber[], segmentLabel: string) => void;
  onRequestDeleteSubscriber: (sub: Subscriber) => void;
}

export function AdminSubscribersTab({
  subscribers,
  searchQuery,
  segment,
  copiedId,
  copiedAllEmails,
  onSearchChange,
  onSegmentChange,
  onCopyEmail,
  onCopyFilteredEmails,
  onExportFilteredCSV,
  onRequestDeleteSubscriber,
}: AdminSubscribersTabProps) {
  const counts = useMemo(() => {
    const nov27 = subscribers.filter(isNov27Subscriber).length;
    const restock = subscribers.filter(isRestockSubscriber).length;
    const storefront = subscribers.filter(
      (s) => !isNov27Subscriber(s) && !isRestockSubscriber(s)
    ).length;
    return {
      all: subscribers.length,
      nov27,
      restock,
      storefront,
    };
  }, [subscribers]);

  const restockBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    subscribers.forEach((s) => {
      const target = getRestockTargetLabel(s);
      if (target) {
        map.set(target, (map.get(target) || 0) + 1);
      }
    });
    return Array.from(map.entries());
  }, [subscribers]);

  const filteredSubscribers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return subscribers.filter((sub) => {
      if (segment === 'nov27' && !isNov27Subscriber(sub)) return false;
      if (segment === 'restock' && !isRestockSubscriber(sub)) return false;
      if (
        segment === 'storefront' &&
        (isNov27Subscriber(sub) || isRestockSubscriber(sub))
      ) {
        return false;
      }

      if (!q) return true;
      return (
        sub.email.toLowerCase().includes(q) ||
        (sub.name && sub.name.toLowerCase().includes(q)) ||
        getSourceDisplayLabel(sub).toLowerCase().includes(q)
      );
    });
  }, [subscribers, segment, searchQuery]);

  return (
    <div className="bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-2xl space-y-5 p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[var(--hairline)]">
        <div>
          <h2 className="font-editorial text-2xl font-normal text-[var(--ink-primary)] text-balance">
            Waitlists &amp; Subscribers
          </h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5 text-pretty">
            Segment by restock alerts, campaign signups, or store buyers, then copy or export that list.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-60">
            <Search
              className="w-4 h-4 absolute left-3.5 top-3 text-[var(--ink-faint)]"
              aria-hidden="true"
            />
            <input
              type="text"
              aria-label="Search subscribers"
              placeholder="Search email or style..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2 text-xs bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-full focus:outline-none focus:border-[var(--ink-primary)] text-[var(--ink-primary)] placeholder:text-[var(--ink-faint)] font-medium min-h-[40px]"
            />
          </div>

          <button
            type="button"
            disabled={filteredSubscribers.length === 0}
            onClick={() => onCopyFilteredEmails(filteredSubscribers)}
            className="studio-btn studio-btn--primary"
          >
            {copiedAllEmails ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                <span>Copied {filteredSubscribers.length}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Shown ({filteredSubscribers.length})</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={filteredSubscribers.length === 0}
            onClick={() => onExportFilteredCSV(filteredSubscribers, segment)}
            className="studio-btn studio-btn--action"
          >
            <Download className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Segment Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 scroll-fade-x pb-1">
          {[
            { id: 'all' as const, label: 'All Contacts', count: counts.all },
            {
              id: 'restock' as const,
              label: 'Restock Waitlists',
              count: counts.restock,
            },
            {
              id: 'nov27' as const,
              label: 'Campaign Reminders',
              count: counts.nov27,
            },
            {
              id: 'storefront' as const,
              label: 'Newsletter & Buyers',
              count: counts.storefront,
            },
          ].map((pill) => {
            const active = segment === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => onSegmentChange(pill.id)}
                className={`press-tactile inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-full transition-[background-color,color,border-color,transform] duration-[150ms] whitespace-nowrap cursor-pointer min-h-[38px] border ${
                  active
                    ? 'bg-[var(--ink-primary)] text-[var(--surface-elevated)] border-transparent'
                    : 'bg-[var(--surface-sunken)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] border-[var(--hairline)]'
                }`}
              >
                <span>{pill.label}</span>
                <span className="font-mono text-[11px] tabular-nums opacity-80">
                  {pill.count}
                </span>
              </button>
            );
          })}
        </div>

        {restockBreakdown.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--ink-muted)]">
            <span className="font-medium">Waiting on restock:</span>
            {restockBreakdown.map(([styleName, count]) => (
              <span
                key={styleName}
                className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/90 text-amber-900 font-medium tabular-nums"
              >
                {styleName} ({count})
              </span>
            ))}
          </div>
        )}
      </div>

      {filteredSubscribers.length === 0 ? (
        <div className="py-16 text-center text-xs text-[var(--ink-muted)] space-y-2 border border-dashed border-[var(--hairline-strong)] rounded-2xl bg-[var(--surface-sunken)] p-6">
          <Mail className="w-7 h-7 text-[var(--ink-faint)] mx-auto" />
          <p className="font-medium text-[var(--ink-primary)] text-sm">
            No contacts in this segment yet
          </p>
          <p>Waitlist signups, paused style alerts, and checkout buyers sync here automatically.</p>
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filteredSubscribers.map((sub) => (
              <div
                key={sub.id}
                className="p-4 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-sunken)] space-y-2.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-mono font-medium text-[var(--ink-primary)] truncate">
                      {sub.email}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] mt-0.5 tabular-nums">
                      {sub.name || 'Visitor'} ·{' '}
                      {new Date(sub.subscribedAt).toLocaleDateString('en-NG', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium shrink-0 border ${
                      isRestockSubscriber(sub)
                        ? 'bg-amber-50 text-amber-900 border-amber-200/90'
                        : 'bg-[var(--surface-elevated)] text-[var(--ink-secondary)] border-[var(--hairline)]'
                    }`}
                  >
                    {getSourceDisplayLabel(sub)}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-3 pt-1.5 border-t border-[var(--hairline)]">
                  <button
                    type="button"
                    onClick={() => onCopyEmail(sub.email, sub.id)}
                    className="press-tactile inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ink-secondary)] py-1 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{copiedId === sub.id ? 'Copied' : 'Copy Email'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDeleteSubscriber(sub)}
                    className="press-tactile inline-flex items-center gap-1 text-[11px] font-medium text-[var(--oxblood)] py-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto border border-[var(--hairline)] rounded-2xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--hairline)] text-[var(--ink-muted)] font-medium text-[11px] bg-[var(--surface-sunken)]">
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">Name</th>
                  <th className="p-3.5">List / Source</th>
                  <th className="p-3.5 text-right">Date Joined</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)] bg-[var(--surface-elevated)]">
                {filteredSubscribers.map((sub) => (
                  <tr
                    key={sub.id}
                    className="hover:bg-[var(--surface-sunken)] transition-colors"
                  >
                    <td className="p-3.5 font-mono font-medium text-[var(--ink-primary)]">
                      {sub.email}
                    </td>
                    <td className="p-3.5 text-[var(--ink-primary)]">
                      {sub.name || (
                        <span className="text-[var(--ink-faint)]">Visitor</span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-[11px] font-medium rounded-full border ${
                          isRestockSubscriber(sub)
                            ? 'bg-amber-50 text-amber-900 border-amber-200/90'
                            : 'bg-[var(--surface-sunken)] text-[var(--ink-secondary)] border-[var(--hairline)]'
                        }`}
                      >
                        {getSourceDisplayLabel(sub)}
                      </span>
                    </td>
                    <td className="p-3.5 text-right text-[var(--ink-muted)] font-mono text-[11px] tabular-nums">
                      {new Date(sub.subscribedAt).toLocaleDateString('en-NG', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onCopyEmail(sub.email, sub.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:underline cursor-pointer"
                        >
                          {copiedId === sub.id ? (
                            <span className="text-emerald-800">Copied</span>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestDeleteSubscriber(sub)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--oxblood)] hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
