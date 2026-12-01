'use client';

import React, { useMemo, useState } from 'react';
import { Users, MessageCircle, Search } from 'lucide-react';
import { CustomerSummary, formatNigeriaWhatsAppPhone } from './adminUtils';

interface AdminClientsTabProps {
  customers: CustomerSummary[];
}

export function AdminClientsTab({ customers }: AdminClientsTabProps) {
  const [search, setSearch] = useState('');

  const filteredCustomers = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <div className="bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-2xl space-y-5 p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--hairline)]">
        <div>
          <h2 className="font-editorial text-2xl font-normal text-[var(--ink-primary)] text-balance">
            Client Directory
          </h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums">
            Everyone who has ordered from NOVEQ, ranked by total spend ({customers.length} total).
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="w-4 h-4 absolute left-3.5 top-3 text-[var(--ink-faint)]"
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label="Search clients"
            placeholder="Search client or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2 text-xs bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-full focus:outline-none focus:border-[var(--ink-primary)] text-[var(--ink-primary)] placeholder:text-[var(--ink-faint)] font-medium min-h-[40px]"
          />
        </div>
      </div>

      {filteredCustomers.length === 0 ? (
        <div className="py-16 text-center text-xs text-[var(--ink-muted)] space-y-2 border border-dashed border-[var(--hairline-strong)] rounded-2xl bg-[var(--surface-sunken)] p-6">
          <Users className="w-7 h-7 text-[var(--ink-faint)] mx-auto" />
          <p className="font-medium text-[var(--ink-primary)] text-sm">
            No matching clients
          </p>
          <p>Client profiles appear here automatically once orders sync.</p>
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filteredCustomers.map((cust, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-sunken)] space-y-2.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-medium text-sm text-[var(--ink-primary)]">
                      {cust.fullName}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">
                      {cust.city}, {cust.state} · {cust.orderCount} order
                      {cust.orderCount > 1 ? 's' : ''}
                    </div>
                  </div>
                  <div className="font-mono font-medium text-[var(--ink-primary)] text-sm tabular-nums">
                    ₦{cust.totalSpent.toLocaleString()}
                  </div>
                </div>

                <div className="text-[11px] font-mono text-[var(--ink-secondary)] truncate">
                  {cust.phone}
                  {!cust.email.includes('@client.noveq') && (
                    <span className="text-[var(--ink-muted)] font-sans ml-2">
                      · {cust.email}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--hairline)]">
                  <span className="text-[11px] text-[var(--ink-muted)] font-mono tabular-nums">
                    Last order{' '}
                    {new Date(cust.lastOrderDate).toLocaleDateString('en-GB')}
                  </span>
                  <a
                    href={`https://wa.me/${formatNigeriaWhatsAppPhone(
                      cust.phone
                    )}?text=${encodeURIComponent(
                      `Hello ${cust.fullName}, checking in from NOVEQ. Let us know if you need anything with your pairs.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="press-tactile inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-[var(--surface-elevated)] text-[11px] font-medium rounded-full transition-[background-color,transform] duration-[150ms]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto border border-[var(--hairline)] rounded-2xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--hairline)] text-[var(--ink-muted)] font-medium text-[11px] bg-[var(--surface-sunken)]">
                  <th className="p-3.5">Client Name</th>
                  <th className="p-3.5">Contact</th>
                  <th className="p-3.5">City</th>
                  <th className="p-3.5 text-right">Orders</th>
                  <th className="p-3.5 text-right">Total Spend</th>
                  <th className="p-3.5 text-right">Last Order</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)] bg-[var(--surface-elevated)]">
                {filteredCustomers.map((cust, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-[var(--surface-sunken)] transition-colors"
                  >
                    <td className="p-3.5 font-medium text-[var(--ink-primary)]">
                      {cust.fullName}
                    </td>
                    <td className="p-3.5 font-mono text-[var(--ink-secondary)]">
                      <div>{cust.phone}</div>
                      {!cust.email.includes('@client.noveq') && (
                        <div className="text-[11px] text-[var(--ink-muted)] font-sans">
                          {cust.email}
                        </div>
                      )}
                    </td>
                    <td className="p-3.5 text-[var(--ink-primary)]">
                      {cust.city}, {cust.state}
                    </td>
                    <td className="p-3.5 text-right font-mono tabular-nums">
                      <span className="inline-block px-2.5 py-0.5 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-full text-[var(--ink-primary)]">
                        {cust.orderCount}
                      </span>
                    </td>
                    <td className="p-3.5 text-right font-mono font-medium text-[var(--ink-primary)] tabular-nums">
                      ₦{cust.totalSpent.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right text-[var(--ink-muted)] font-mono text-[11px] tabular-nums">
                      {new Date(cust.lastOrderDate).toLocaleDateString('en-GB')}
                    </td>
                    <td className="p-3.5 text-right">
                      <a
                        href={`https://wa.me/${formatNigeriaWhatsAppPhone(
                          cust.phone
                        )}?text=${encodeURIComponent(
                          `Hello ${cust.fullName}, checking in from NOVEQ. Let us know if you need anything with your pairs.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="press-tactile inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-[var(--surface-elevated)] text-[11px] font-medium rounded-full transition-[background-color,transform] duration-[150ms] min-h-[34px]"
                      >
                        <MessageCircle className="w-3 h-3" />
                        <span>WhatsApp</span>
                      </a>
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
