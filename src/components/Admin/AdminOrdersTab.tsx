'use client';

import React from 'react';
import Image from 'next/image';
import {
  Search,
  RefreshCw,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  Check,
  MessageCircle,
  FileText,
  Eye,
  Download,
  Trash2,
} from 'lucide-react';
import { Order } from '@/types/commerce';
import {
  getOrderStatusBadge,
  getOrderStatusLabel,
  normalizeOrderStatus,
  getWhatsAppUrlForOrder,
  generateWaybillText,
} from './adminUtils';

interface StatusCounts {
  all: number;
  paid: number;
  sourcing: number;
  outForDelivery: number;
  delivered: number;
  cancelled: number;
}

interface AdminOrdersTabProps {
  orders: Order[];
  filteredOrders: Order[];
  statusCounts: StatusCounts;
  loading: boolean;
  filterStatus: string;
  searchQuery: string;
  expandedOrderId: string | null;
  savingStatusId: string | null;
  statusSaveFeedback: Record<string, { ok: boolean; text: string }>;
  copiedId: string | null;
  onFilterStatusChange: (status: string) => void;
  onSearchQueryChange: (query: string) => void;
  onToggleExpandOrder: (orderId: string | null) => void;
  onInstantStatusChange: (orderId: string, status: Order['status']) => void;
  onCopy: (text: string, id: string) => void;
  onOpenOrderModal: (order: Order) => void;
  onRequestDeleteOrder: (order: Order) => void;
}

export function AdminOrdersTab({
  filteredOrders,
  statusCounts,
  loading,
  filterStatus,
  searchQuery,
  expandedOrderId,
  savingStatusId,
  statusSaveFeedback,
  copiedId,
  onFilterStatusChange,
  onSearchQueryChange,
  onToggleExpandOrder,
  onInstantStatusChange,
  onCopy,
  onOpenOrderModal,
  onRequestDeleteOrder,
}: AdminOrdersTabProps) {
  return (
    <div className="bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-2xl space-y-5 p-5 sm:p-6">
      {/* Header & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[var(--hairline)]">
        <div>
          <h2 className="font-editorial text-2xl font-normal text-[var(--ink-primary)] text-balance">
            Orders &amp; Delivery Queue
          </h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5 text-pretty">
            Newest orders appear first. Select any row to update progress, copy a courier waybill, or message the buyer.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search
            className="w-4 h-4 absolute left-3.5 top-3 text-[var(--ink-faint)]"
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label="Search orders"
            placeholder="Search order ID, name, phone, city..."
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-full focus:outline-none focus:border-[var(--ink-primary)] text-[var(--ink-primary)] placeholder:text-[var(--ink-faint)] font-medium min-h-[40px] transition-[border-color] duration-[140ms]"
          />
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex items-center gap-2 pb-1 scroll-fade-x">
        {[
          { id: 'all', label: 'All Orders', count: statusCounts.all },
          { id: 'paid', label: 'Paid', count: statusCounts.paid },
          { id: 'sourcing', label: 'In Studio', count: statusCounts.sourcing },
          {
            id: 'out for delivery',
            label: 'Out for Delivery',
            count: statusCounts.outForDelivery,
          },
          { id: 'delivered', label: 'Delivered', count: statusCounts.delivered },
          { id: 'cancelled', label: 'Cancelled', count: statusCounts.cancelled },
        ].map((tab) => {
          const isSelected = filterStatus === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterStatusChange(tab.id)}
              className={`press-tactile inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-full whitespace-nowrap transition-[background-color,color,border-color,transform] duration-[150ms] ease-[cubic-bezier(0.23,1,0.32,1)] min-h-[38px] cursor-pointer border ${
                isSelected
                  ? 'bg-[var(--ink-primary)] text-[var(--surface-elevated)] border-transparent'
                  : 'bg-[var(--surface-sunken)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] border-[var(--hairline)]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[11px] font-mono px-1.5 py-0.5 rounded-full tabular-nums ${
                  isSelected
                    ? 'bg-[var(--surface-elevated)]/20 text-[var(--surface-elevated)]'
                    : 'bg-[var(--surface-elevated)] text-[var(--ink-primary)]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading orders">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="p-4 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-2xl animate-pulse flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="h-4 w-28 bg-[var(--surface-active)] rounded" />
                <div className="h-4 w-16 bg-[var(--surface-hover)] rounded-full" />
              </div>
              <div className="h-4 w-36 bg-[var(--surface-active)] rounded" />
              <div className="h-5 w-24 bg-[var(--surface-active)] rounded" />
            </div>
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="py-14 text-center text-xs text-[var(--ink-muted)] space-y-3 border border-dashed border-[var(--hairline-strong)] rounded-2xl bg-[var(--surface-sunken)] p-6">
          <ShoppingBag className="w-7 h-7 text-[var(--ink-faint)] mx-auto" />
          <div className="space-y-1">
            <p className="font-medium text-[var(--ink-primary)] text-sm">
              No orders match this view
            </p>
            <p className="max-w-sm mx-auto text-pretty">
              {searchQuery || filterStatus !== 'all'
                ? 'Clear your search query or switch back to All Orders to see every record.'
                : 'New Paystack checkouts and manual offline sales sync here automatically.'}
            </p>
          </div>
          {(searchQuery || filterStatus !== 'all') && (
            <button
              type="button"
              onClick={() => {
                onSearchQueryChange('');
                onFilterStatusChange('all');
              }}
              className="studio-btn studio-btn--action"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const statusSaved = statusSaveFeedback[order.id];
            const currentNormalizedStatus = normalizeOrderStatus(order.status);
            const hasDiscount = Boolean(
              order.discountAmount && order.discountAmount > 0
            );
            const pairCount = order.items.reduce((s, i) => s + i.quantity, 0);

            return (
              <div
                key={order.id}
                className={`border rounded-2xl transition-[border-color,background-color] duration-[150ms] ease-[cubic-bezier(0.23,1,0.32,1)] overflow-hidden ${
                  isExpanded
                    ? 'border-[var(--hairline-strong)] bg-[var(--surface-elevated)]'
                    : 'border-[var(--hairline)] bg-[var(--surface-sunken)] hover:bg-[var(--surface-elevated)] hover:border-[var(--hairline-strong)]'
                }`}
              >
                {/* Tappable Summary Row */}
                <button
                  type="button"
                  onClick={() =>
                    onToggleExpandOrder(isExpanded ? null : order.id)
                  }
                  aria-expanded={isExpanded}
                  className="w-full text-left p-4 sm:px-5 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  {/* Left: ID, Channel, Date */}
                  <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                    <span className="font-mono text-xs font-medium text-[var(--ink-primary)] tabular-nums">
                      {order.id}
                    </span>
                    <span
                      className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium border ${
                        order.id.startsWith('NOV-OFF')
                          ? 'bg-[var(--surface-elevated)] border-[var(--hairline)] text-[var(--ink-secondary)]'
                          : 'bg-emerald-50/90 text-emerald-900 border-emerald-200/80'
                      }`}
                    >
                      {order.id.startsWith('NOV-OFF') ? 'Offline' : 'Online'}
                    </span>
                    {hasDiscount && (
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[var(--surface-elevated)] text-[var(--ink-secondary)] border border-[var(--hairline)] font-mono tabular-nums">
                        -₦{order.discountAmount?.toLocaleString()}
                      </span>
                    )}
                    <span className="text-[11px] text-[var(--ink-faint)] font-mono tabular-nums">
                      {new Date(order.createdAt).toLocaleDateString('en-NG', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  {/* Middle: Customer & Destination */}
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="font-medium text-[var(--ink-primary)]">
                      {order.customer.fullName}
                    </span>
                    <span className="text-[var(--ink-faint)]">·</span>
                    <span className="text-[var(--ink-muted)]">
                      {order.customer.city}
                    </span>
                    <span className="text-[var(--ink-faint)]">·</span>
                    <span className="font-mono text-[var(--ink-secondary)] tabular-nums">
                      {pairCount} pair{pairCount > 1 ? 's' : ''}
                    </span>
                  </div>

                  {/* Right: Total, Status Pill, Expand Icon */}
                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <div className="font-mono font-medium text-[var(--ink-primary)] text-sm tabular-nums text-right">
                      ₦{order.total.toLocaleString()}
                    </div>

                    <span
                      className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${getOrderStatusBadge(
                        order.status
                      )}`}
                    >
                      {getOrderStatusLabel(order.status)}
                    </span>

                    <div className="text-[var(--ink-faint)] p-1">
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-[var(--ink-primary)]" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </div>
                  </div>
                </button>

                {/* Expanded Order Panel */}
                {isExpanded && (
                  <div className="border-t border-[var(--hairline)] bg-[var(--surface-sunken)] p-4 sm:p-6 space-y-5">
                    {/* Ordered Pairs */}
                    <div className="space-y-2.5">
                      <div className="text-xs font-medium text-[var(--ink-muted)]">
                        Pairs Ordered ({order.items.length})
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {order.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-3 p-3 bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-xl"
                          >
                            <div className="relative w-12 h-12 bg-[var(--surface-canvas)] border border-[var(--hairline)] rounded-lg shrink-0 overflow-hidden">
                              <Image
                                src={
                                  item.product.images[0]?.src ||
                                  '/images/products/the-weave-black.jpg'
                                }
                                alt={item.product.name}
                                fill
                                unoptimized={Boolean(
                                  item.product.images[0]?.src?.startsWith('data:') ||
                                    item.product.images[0]?.src?.startsWith('http')
                                )}
                                sizes="48px"
                                className="object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0 text-xs">
                              <div className="font-medium text-[var(--ink-primary)] truncate">
                                {item.product.name}
                              </div>
                              <div className="text-[11px] text-[var(--ink-secondary)] font-mono mt-0.5 tabular-nums">
                                {item.selectedColour || item.product.colour} ·{' '}
                                {item.selectedSize} · Qty {item.quantity}
                              </div>
                              <div className="text-[11px] text-[var(--ink-muted)] font-mono mt-0.5 tabular-nums">
                                ₦{item.product.price.toLocaleString()} each
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Customer Contact & Address */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-2xl space-y-1.5">
                        <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                          Buyer Contact
                        </div>
                        <div className="font-medium text-sm text-[var(--ink-primary)]">
                          {order.customer.fullName}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[var(--ink-faint)]">Phone</span>
                          <a
                            href={`tel:${order.customer.phone}`}
                            className="font-mono text-[var(--ink-secondary)] font-medium hover:underline"
                          >
                            {order.customer.phone}
                          </a>
                        </div>
                        <div className="flex items-center gap-2 truncate">
                          <span className="text-[var(--ink-faint)]">Email</span>
                          <span className="font-mono text-[var(--ink-muted)] truncate">
                            {order.customer.email.includes('@client.noveq') ? (
                              <span className="italic font-sans">
                                No email (offline entry)
                              </span>
                            ) : (
                              order.customer.email
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-2xl space-y-2">
                        <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                          Delivery Destination
                        </div>
                        <div className="font-medium text-[var(--ink-primary)] leading-relaxed">
                          {order.customer.address}, {order.customer.city},{' '}
                          {order.customer.state}
                        </div>
                        {order.customer.deliveryNotes ? (
                          <div className="p-2.5 bg-amber-50/80 border border-amber-200/80 text-amber-950 rounded-xl text-[11px]">
                            <span className="font-medium">Courier note: </span>
                            &ldquo;{order.customer.deliveryNotes}&rdquo;
                          </div>
                        ) : (
                          <div className="text-[var(--ink-faint)] text-[11px]">
                            No special courier note added.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Status Control & Quick Actions */}
                    <div className="p-4 bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-center gap-3 flex-wrap">
                        <label
                          htmlFor={`order-status-${order.id}`}
                          className="text-xs font-medium text-[var(--ink-muted)]"
                        >
                          Progress
                        </label>

                        <select
                          id={`order-status-${order.id}`}
                          value={currentNormalizedStatus}
                          disabled={savingStatusId === order.id}
                          onChange={(e) =>
                            onInstantStatusChange(
                              order.id,
                              e.target.value as Order['status']
                            )
                          }
                          className={`text-xs font-medium px-3.5 py-2 rounded-xl border focus:outline-none focus:border-[var(--ink-primary)] cursor-pointer min-h-[40px] ${getOrderStatusBadge(
                            order.status
                          )}`}
                        >
                          <option value="paid">Paid · Ready for Workshop</option>
                          <option value="sourcing">In Studio · Handcrafting</option>
                          <option value="out for delivery">
                            Out for Delivery · With Courier
                          </option>
                          <option value="delivered">Delivered · Confirmed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>

                        {statusSaved && (
                          <span
                            className={`text-xs font-medium flex items-center gap-1 font-mono ${
                              statusSaved.ok ? 'text-emerald-800' : 'text-red-800'
                            }`}
                          >
                            {statusSaved.ok && <Check className="w-3.5 h-3.5" />}
                            <span>{statusSaved.text}</span>
                          </span>
                        )}
                        {savingStatusId === order.id && (
                          <span className="text-xs text-[var(--ink-muted)] flex items-center gap-1">
                            <RefreshCw className="w-3 h-3 animate-spin text-[var(--ink-secondary)]" />
                            <span>Syncing...</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <a
                          href={getWhatsAppUrlForOrder(order)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="press-tactile inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-[var(--surface-elevated)] text-xs font-medium rounded-full transition-[background-color,transform] duration-[160ms] min-h-[38px]"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>

                        <button
                          type="button"
                          onClick={() =>
                            onCopy(
                              generateWaybillText(order),
                              `waybill-${order.id}`
                            )
                          }
                          className="studio-btn studio-btn--action"
                        >
                          <FileText className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                          <span>
                            {copiedId === `waybill-${order.id}`
                              ? 'Copied'
                              : 'Waybill'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenOrderModal(order)}
                          className="studio-btn studio-btn--action"
                        >
                          <Eye className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                          <span>Summary</span>
                        </button>

                        <a
                          href={`/order-confirmation/${order.id}/receipt`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="studio-btn studio-btn--action"
                        >
                          <Download className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                          <span>Receipt</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => onRequestDeleteOrder(order)}
                          className="studio-btn studio-btn--danger"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
