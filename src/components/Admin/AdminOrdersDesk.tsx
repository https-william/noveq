'use client';

import React, { useMemo, useState, useRef } from 'react';
import Link from 'next/link';
import {
  Search,
  Check,
  Copy,
  MessageCircle,
  Truck,
  MapPin,
  Phone,
  Mail,
  PlusCircle,
  Package,
  ExternalLink,
  Trash2,
  ArrowUp,
} from 'lucide-react';
import { Order } from '@/types/commerce';

interface AdminOrdersDeskProps {
  orders: Order[];
  loading: boolean;
  savingStatusId: string | null;
  copiedId: string | null;
  onInstantStatusChange: (orderId: string, newStatus: Order['status']) => void;
  onCopy: (text: string, id: string) => void;
  onOpenLogSale: () => void;
  onRequestDelete?: (order: Order) => void;
}

const STATUS_OPTIONS: Array<{ value: Order['status']; label: string }> = [
  { value: 'paid', label: 'Paid' },
  { value: 'sourcing', label: 'Sourcing' },
  { value: 'processing', label: 'In Studio' },
  { value: 'out for delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

const ACTIVE_STATUSES = new Set<Order['status']>([
  'paid',
  'sourcing',
  'processing',
  'out for delivery',
  'shipped',
]);

function getStatusBadgeClass(status: Order['status']) {
  if (status === 'delivered') return 'bg-emerald-50 text-emerald-900 border-emerald-200';
  if (status === 'cancelled') return 'bg-stone-100 text-stone-600 border-stone-200';
  if (status === 'out for delivery' || status === 'shipped') {
    return 'bg-sky-50 text-sky-900 border-sky-200';
  }
  return 'bg-amber-50 text-amber-950 border-amber-200';
}

function getStatusLabel(status: Order['status']) {
  const match = STATUS_OPTIONS.find((s) => s.value === status);
  if (match) return match.label;
  if (status === 'shipped') return 'Out for Delivery';
  return status;
}

function getNextStatus(status: Order['status']): Order['status'] | null {
  if (status === 'paid') return 'processing';
  if (status === 'sourcing') return 'processing';
  if (status === 'processing') return 'out for delivery';
  if (status === 'out for delivery' || status === 'shipped') return 'delivered';
  return null;
}

export function AdminOrdersDesk({
  orders,
  loading,
  savingStatusId,
  copiedId,
  onInstantStatusChange,
  onCopy,
  onOpenLogSale,
  onRequestDelete,
}: AdminOrdersDeskProps) {
  const [query, setQuery] = useState('');
  const [segment, setSegment] = useState<'action' | 'all' | 'delivered' | 'cancelled'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inspectorRef = useRef<HTMLDivElement>(null);

  const actionCount = useMemo(
    () => orders.filter((o) => ACTIVE_STATUSES.has(o.status)).length,
    [orders]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (segment === 'action' && !ACTIVE_STATUSES.has(o.status)) return false;
      if (segment === 'delivered' && o.status !== 'delivered') return false;
      if (segment === 'cancelled' && o.status !== 'cancelled') return false;
      if (!q) return true;
      const hay = [
        o.id,
        o.customer.fullName,
        o.customer.phone,
        o.customer.email,
        o.customer.city,
        o.customer.state,
        ...o.items.map((i) => i.product.name),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [orders, query, segment]);

  const selectedOrder =
    filtered.find((o) => o.id === selectedId) || filtered[0] || null;

  const handleSelectOrder = (orderId: string) => {
    setSelectedId(orderId);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.requestAnimationFrame(() => {
        inspectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const handleListKeyDown = (e: React.KeyboardEvent) => {
    if (filtered.length === 0) return;
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const currentIndex = filtered.findIndex((o) => o.id === selectedOrder?.id);
    const nextIndex =
      e.key === 'ArrowDown'
        ? Math.min(filtered.length - 1, currentIndex + 1)
        : Math.max(0, currentIndex - 1);
    const next = filtered[nextIndex];
    if (next) setSelectedId(next.id);
  };

  const buildWaybill = (o: Order) => {
    const items = o.items
      .map((i) => `${i.quantity}x ${i.product.name} (${i.selectedSize}${i.selectedColour ? `, ${i.selectedColour}` : ''})`)
      .join('; ');
    return `NOVEQ ORDER ${o.id}\nBuyer: ${o.customer.fullName}\nPhone: ${o.customer.phone}\nAddress: ${o.customer.address}, ${o.customer.city}, ${o.customer.state}\nItems: ${items}\nTotal: ₦${o.total.toLocaleString()}`;
  };

  const buildWhatsappHref = (o: Order) => {
    const digits = (o.customer.phone || '').replace(/\D+/g, '');
    const intl = digits.startsWith('0') ? `234${digits.slice(1)}` : digits;
    const msg = `Hello ${o.customer.fullName}, regarding your NOVEQ order ${o.id}.`;
    return `https://wa.me/${intl}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-[12px] overflow-hidden shadow-[var(--shadow-card)]">
      {/* Toolbar */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--surface-toolbar)]">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'action' as const, label: `Needs Action (${actionCount})` },
            { id: 'all' as const, label: `All (${orders.length})` },
            {
              id: 'delivered' as const,
              label: `Delivered (${orders.filter((o) => o.status === 'delivered').length})`,
            },
            {
              id: 'cancelled' as const,
              label: `Cancelled (${orders.filter((o) => o.status === 'cancelled').length})`,
            },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSegment(s.id)}
              className={`px-3 py-1.5 rounded-[7px] text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                segment === s.id
                  ? 'bg-[var(--ink-primary)] text-[var(--surface-elevated)]'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[var(--ink-faint)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setQuery('');
            }}
            placeholder="Search name, order ID, city..."
            className="w-full pl-8 pr-3 py-1.5 bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-[8px] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--ink-primary)]"
          />
        </div>
      </div>

      {/* Split-Pane Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px]">
        {/* Left List */}
        <div
          ref={listRef}
          onKeyDown={handleListKeyDown}
          tabIndex={0}
          aria-label="Orders list (use arrow keys to navigate)"
          className="lg:col-span-5 lg:border-r border-[var(--hairline)] divide-y divide-[var(--hairline)] max-h-[540px] overflow-y-auto focus:outline-none"
        >
          {loading ? (
            <div className="p-6 text-xs text-[var(--ink-muted)]">Loading orders...</div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <Package className="w-6 h-6 text-[var(--ink-faint)] mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-[var(--ink-primary)]">
                  {segment === 'action' ? 'All caught up' : 'No matching orders'}
                </p>
                <p className="text-xs text-[var(--ink-muted)]">
                  {segment === 'action'
                    ? 'Zero orders are waiting for processing or dispatch.'
                    : 'Try clearing your search or switching filters.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenLogSale}
                className="studio-btn studio-btn--primary"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Log Sale</span>
              </button>
            </div>
          ) : (
            filtered.map((order) => {
              const isSelected = selectedOrder?.id === order.id;
              const pairCount = order.items.reduce((s, i) => s + i.quantity, 0);
              return (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => handleSelectOrder(order.id)}
                  className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[var(--surface-canvas)]'
                      : 'hover:bg-[var(--surface-raised)]'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-[var(--ink-primary)] truncate">
                        {order.customer.fullName}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] font-mono tabular-nums truncate">
                      {order.id}
                      <span className="font-sans ml-2">
                        {order.customer.city} ({pairCount} {pairCount === 1 ? 'pair' : 'pairs'})
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-xs font-mono font-semibold text-[var(--ink-primary)] tabular-nums">
                      ₦{order.total.toLocaleString()}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-medium border rounded-[6px] ${getStatusBadgeClass(
                        order.status
                      )}`}
                    >
                      {getStatusLabel(order.status)}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Live Inspector */}
        <div
          ref={inspectorRef}
          className="lg:col-span-7 p-5 sm:p-6 bg-[var(--surface-elevated)] border-t lg:border-t-0 border-[var(--hairline)] scroll-mt-20"
        >
          {!selectedOrder ? (
            <div className="h-full flex items-center justify-center text-xs text-[var(--ink-muted)]">
              Select an order on the left to inspect details and update status.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Mobile jump-back control */}
              <button
                type="button"
                onClick={() =>
                  listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="lg:hidden inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>Back to orders list</span>
              </button>
              {/* Top Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--hairline)] pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
                      {selectedOrder.customer.fullName}
                    </h3>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-medium border rounded-[6px] ${getStatusBadgeClass(
                        selectedOrder.status
                      )}`}
                    >
                      {getStatusLabel(selectedOrder.status)}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-[var(--ink-muted)]">
                    {selectedOrder.id}
                    <span className="font-sans ml-2">
                      {new Date(selectedOrder.createdAt).toLocaleDateString('en-NG', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-xl font-semibold font-mono text-[var(--ink-primary)] tabular-nums">
                    ₦{selectedOrder.total.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    {selectedOrder.payment?.provider === 'manual' ? 'Manual sale' : 'Paid online'}
                  </div>
                </div>
              </div>

              {/* One-Tap Status Workflow */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--ink-muted)]">
                    Order status
                  </span>
                  {getNextStatus(selectedOrder.status) && (
                    <button
                      type="button"
                      disabled={savingStatusId === selectedOrder.id}
                      onClick={() =>
                        onInstantStatusChange(
                          selectedOrder.id,
                          getNextStatus(selectedOrder.status)!
                        )
                      }
                      className="px-2.5 py-1 bg-[var(--ink-primary)] text-[var(--surface-elevated)] text-[11px] font-medium rounded-[6px] hover:bg-[var(--ink-secondary)] cursor-pointer transition-colors disabled:opacity-60"
                    >
                      Mark as {getStatusLabel(getNextStatus(selectedOrder.status)!)}
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {STATUS_OPTIONS.map((opt) => {
                    const active = selectedOrder.status === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        disabled={savingStatusId === selectedOrder.id}
                        onClick={() => onInstantStatusChange(selectedOrder.id, opt.value)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-[7px] border cursor-pointer transition-colors disabled:opacity-60 ${
                          active
                            ? 'bg-[var(--ink-primary)] text-[var(--surface-elevated)] border-[var(--ink-primary)]'
                            : 'bg-[var(--surface-elevated)] text-[var(--ink-muted)] border-[var(--hairline)] hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Items Ordered (surface-tinted, zero nested box borders) */}
              <div className="space-y-2">
                <span className="text-xs font-medium text-[var(--ink-muted)] block">
                  Items
                </span>
                <div className="bg-[var(--surface-raised)] rounded-[10px] divide-y divide-[var(--hairline)]">
                  {selectedOrder.items.map((item, idx) => (
                    <div
                      key={`${item.product.slug}-${idx}`}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-[var(--ink-primary)] truncate">
                          {item.quantity}× {item.product.name}
                        </div>
                        <div className="text-[var(--ink-muted)]">
                          {item.selectedSize}
                          {item.selectedColour ? `, ${item.selectedColour}` : ''}
                        </div>
                      </div>
                      <span className="font-mono font-medium text-[var(--ink-primary)] tabular-nums shrink-0">
                        ₦{(item.product.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Buyer Contact & Delivery (surface-tinted, zero nested box borders) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 bg-[var(--surface-raised)] rounded-[10px] space-y-1.5">
                  <div className="font-medium text-[var(--ink-primary)] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                    Delivery address
                  </div>
                  <p className="text-[var(--ink-muted)] leading-relaxed [overflow-wrap:anywhere]">
                    {selectedOrder.customer.address}, {selectedOrder.customer.city},{' '}
                    {selectedOrder.customer.state}
                  </p>
                </div>

                <div className="p-3.5 bg-[var(--surface-raised)] rounded-[10px] space-y-1.5">
                  <div className="font-medium text-[var(--ink-primary)]">Contact</div>
                  <button
                    type="button"
                    onClick={() => onCopy(selectedOrder.customer.phone, `phone-${selectedOrder.id}`)}
                    className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] flex items-center gap-1.5 font-mono cursor-pointer transition-colors"
                    title="Copy phone number"
                  >
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    <span>{selectedOrder.customer.phone}</span>
                    {copiedId === `phone-${selectedOrder.id}` && (
                      <Check className="w-3 h-3 text-emerald-700" />
                    )}
                  </button>
                  <div className="text-[var(--ink-muted)] flex items-center gap-1.5 min-w-0">
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span className="[overflow-wrap:anywhere]">{selectedOrder.customer.email}</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onCopy(buildWaybill(selectedOrder), `waybill-${selectedOrder.id}`)}
                  className="studio-btn studio-btn--action"
                >
                  {copiedId === `waybill-${selectedOrder.id}` ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copiedId === `waybill-${selectedOrder.id}` ? 'Waybill copied' : 'Copy waybill'}
                  </span>
                </button>

                <a
                  href={buildWhatsappHref(selectedOrder)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="studio-btn studio-btn--action"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Message buyer</span>
                </a>

                <Link
                  href={`/order-confirmation/${selectedOrder.id}/receipt`}
                  target="_blank"
                  className="studio-btn studio-btn--action"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Receipt</span>
                </Link>

                {onRequestDelete && (
                  <button
                    type="button"
                    onClick={() => onRequestDelete(selectedOrder)}
                    className="studio-btn studio-btn--danger sm:ml-auto"
                    title="Remove order record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                )}

                <div className="w-full sm:w-auto flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)] pt-1 sm:pt-0">
                  <Truck className="w-3.5 h-3.5" />
                  <span className="tabular-nums">Delivery ₦{(selectedOrder.deliveryFee || 0).toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
