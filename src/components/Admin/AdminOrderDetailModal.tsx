'use client';

import React from 'react';
import Image from 'next/image';
import { X, FileText, MessageCircle, Trash2 } from 'lucide-react';
import { Order } from '@/types/commerce';
import {
  generateWaybillText,
  getOrderStatusBadge,
  getOrderStatusLabel,
  getWhatsAppUrlForOrder,
} from './adminUtils';

interface AdminOrderDetailModalProps {
  order: Order;
  copiedId: string | null;
  onCopyWaybill: (text: string, id: string) => void;
  onRequestDelete: (order: Order) => void;
  onClose: () => void;
}

export function AdminOrderDetailModal({
  order,
  copiedId,
  onCopyWaybill,
  onRequestDelete,
  onClose,
}: AdminOrderDetailModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-detail-title"
      className="fixed inset-0 z-[var(--z-modal)] bg-[var(--ink-primary)]/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="max-w-xl w-full my-8 p-1.5 rounded-[26px] bg-[var(--surface-raised)] border border-[var(--hairline)] shadow-[0_24px_64px_-16px_rgba(42,27,21,0.24)]">
        <div className="bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-[20px] overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[var(--hairline)] bg-[var(--surface-sunken)] flex items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-[var(--ink-muted)]">
                  Order Record
                </span>
                <span
                  className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${getOrderStatusBadge(
                    order.status
                  )}`}
                >
                  {getOrderStatusLabel(order.status)}
                </span>
              </div>
              <h3
                id="order-detail-title"
                className="text-xl font-medium font-mono tabular-nums text-[var(--ink-primary)]"
              >
                {order.id}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close order details"
              className="press-tactile p-1.5 hover:bg-[var(--surface-hover)] rounded-full text-[var(--ink-primary)] min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 sm:p-6 space-y-5 text-xs">
            <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-xl space-y-1">
              <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                Buyer &amp; Delivery Address
              </div>
              <div className="text-sm font-medium text-[var(--ink-primary)]">
                {order.customer.fullName}
              </div>
              <div className="font-mono text-[var(--ink-secondary)]">
                {order.customer.phone}
              </div>
              <div className="text-[var(--ink-muted)]">
                {order.customer.email.includes('@client.noveq')
                  ? 'No email provided (offline entry)'
                  : order.customer.email}
              </div>
              <div className="text-[var(--ink-primary)] pt-1 font-medium">
                {order.customer.address}, {order.customer.city},{' '}
                {order.customer.state}
              </div>
              {order.customer.deliveryNotes && (
                <div className="pt-2 text-[var(--ink-muted)] italic">
                  Note: &ldquo;{order.customer.deliveryNotes}&rdquo;
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-[var(--ink-muted)]">
                Pairs Ordered ({order.items.length})
              </div>
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-3 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-xl"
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
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-[var(--ink-primary)] truncate">
                      {item.product.name}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] font-mono tabular-nums mt-0.5">
                      {item.selectedColour || item.product.colour} ·{' '}
                      {item.selectedSize} · Qty {item.quantity} · ₦
                      {item.product.price.toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-xl space-y-2 font-mono tabular-nums">
              <div className="flex justify-between text-[var(--ink-muted)]">
                <span>
                  {order.discountAmount ? 'Pairs Regular Total' : 'Subtotal'}
                </span>
                <span>
                  ₦{(order.originalSubtotal ?? order.subtotal).toLocaleString()}
                </span>
              </div>
              {order.discountAmount && order.discountAmount > 0 ? (
                <div className="flex justify-between text-[var(--ink-secondary)] font-medium">
                  <span>Black Friday Edit (25% Off Pairs)</span>
                  <span>-₦{order.discountAmount.toLocaleString()}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-[var(--ink-muted)]">
                <span>
                  Delivery Fee{order.discountAmount ? ' (Excluded)' : ''}
                </span>
                <span>₦{order.deliveryFee.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm font-medium text-[var(--ink-primary)] pt-2 border-t border-[var(--hairline)]">
                <span>Total Paid</span>
                <span>₦{order.total.toLocaleString()}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  onCopyWaybill(
                    generateWaybillText(order),
                    `modal-waybill-${order.id}`
                  )
                }
                className="studio-btn studio-btn--action min-h-[44px]"
              >
                <FileText className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                <span>
                  {copiedId === `modal-waybill-${order.id}`
                    ? 'Waybill Copied'
                    : 'Copy Waybill'}
                </span>
              </button>

              <a
                href={getWhatsAppUrlForOrder(order)}
                target="_blank"
                rel="noopener noreferrer"
                className="press-tactile inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-800 hover:bg-emerald-900 text-[var(--surface-elevated)] text-xs font-medium rounded-full transition-[background-color,transform] duration-[160ms] min-h-[44px]"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Buyer</span>
              </a>
            </div>
          </div>

          <div className="p-4 border-t border-[var(--hairline)] bg-[var(--surface-sunken)] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onRequestDelete(order)}
              className="studio-btn studio-btn--danger min-h-[40px]"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove Order</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="studio-btn studio-btn--primary px-6 min-h-[40px]"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
