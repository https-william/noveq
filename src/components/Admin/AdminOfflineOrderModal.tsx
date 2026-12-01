'use client';

import React from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { Product } from '@/types/commerce';
import {
  WORLDWIDE_WOMEN_SIZES,
  formatCompactInternationalSize,
} from '@/config/sizing';
import { BLACK_FRIDAY_DISCOUNT_RATE } from '@/config/blackFriday';
import { OfflineOrderForm } from './adminUtils';

interface AdminOfflineOrderModalProps {
  products: Product[];
  form: OfflineOrderForm;
  confirmStep: boolean;
  isSubmitting: boolean;
  onChangeForm: (form: OfflineOrderForm) => void;
  onSetConfirmStep: (step: boolean) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export function AdminOfflineOrderModal({
  products,
  form,
  confirmStep,
  isSubmitting,
  onChangeForm,
  onSetConfirmStep,
  onSubmit,
  onClose,
}: AdminOfflineOrderModalProps) {
  const selectedProduct = products.find(
    (p) => p.name.toLowerCase() === form.productName.toLowerCase()
  );

  const getProductUnitPrice = (name: string): number => {
    const matched = products.find(
      (p) => p.name.toLowerCase() === name.toLowerCase()
    );
    if (matched && matched.price > 0) return matched.price;
    if (name.toLowerCase().includes('weave')) return 20000;
    if (name.toLowerCase().includes('bow')) return 22000;
    return 20000;
  };

  const calculateTotal = (
    unitPrice: number,
    qty: number,
    applyBf: boolean
  ): number => {
    const raw = unitPrice * qty;
    return applyBf ? Math.round(raw * (1 - BLACK_FRIDAY_DISCOUNT_RATE)) : raw;
  };

  const colourOptions =
    selectedProduct?.colours && selectedProduct.colours.length > 0
      ? selectedProduct.colours.map((c) => c.name)
      : [
          'Black',
          'Warm Cognac',
          'Burgundy',
          'Off White',
          'Army Green',
          'Dark Brown',
        ];

  const inputClass =
    'w-full px-3.5 py-2.5 bg-[var(--surface-sunken)] border border-[var(--hairline-strong)] rounded-xl text-[var(--ink-primary)] font-medium min-h-[44px] focus:outline-none focus:border-[var(--ink-primary)] transition-[border-color] duration-[140ms]';
  const labelClass =
    'block text-xs font-medium text-[var(--ink-secondary)] mb-1.5';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="offline-order-title"
      className="fixed inset-0 z-[var(--z-modal)] bg-[var(--ink-primary)]/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="max-w-lg w-full my-8 p-1.5 rounded-[26px] bg-[var(--surface-raised)] border border-[var(--hairline)] shadow-[0_24px_64px_-16px_rgba(42,27,21,0.24)]">
        <div className="bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-[20px] overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[var(--hairline)] bg-[var(--surface-sunken)] flex items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-medium text-[var(--ink-muted)] block">
                WhatsApp or Direct Sale
              </span>
              <h3
                id="offline-order-title"
                className="font-editorial text-2xl font-normal text-[var(--ink-primary)]"
              >
                Record Offline Sale
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close offline order modal"
              className="press-tactile p-1.5 hover:bg-[var(--surface-hover)] rounded-full min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4 text-[var(--ink-primary)]" />
            </button>
          </div>

          {confirmStep ? (
            <div className="p-6 space-y-4">
              <div className="p-4 bg-amber-50/90 border border-amber-200/90 rounded-xl flex gap-3 text-amber-950">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-medium">Confirm this offline order</p>
                  <p className="text-amber-900/90 leading-relaxed">
                    Saves directly to NOVEQ Cloud, syncs to Google Sheets, and notifies the studio Telegram group.
                  </p>
                </div>
              </div>

              <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-xl space-y-2 text-xs">
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--ink-muted)]">Buyer</span>
                  <span className="font-medium text-[var(--ink-primary)] text-right">
                    {form.customerName}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--ink-muted)]">Phone</span>
                  <span className="font-mono text-[var(--ink-primary)]">
                    {form.phone}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--ink-muted)]">Pair</span>
                  <span className="font-medium text-[var(--ink-primary)] text-right">
                    {form.productName} ({form.colour}, {form.size}) × {form.quantity}
                  </span>
                </div>
                {form.applyBlackFridayDiscount && (
                  <div className="flex justify-between gap-3 text-[var(--ink-secondary)] font-medium">
                    <span>Discount</span>
                    <span>25% off pair pricing applied</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[var(--hairline)] pt-2 text-sm font-medium text-[var(--ink-primary)]">
                  <span>Total Amount</span>
                  <span className="font-mono tabular-nums">
                    ₦{form.total.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-[var(--ink-muted)]">
                  <span>Channel</span>
                  <span>{form.paymentMethod}</span>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onSetConfirmStep(false)}
                  className="studio-btn studio-btn--action flex-1 min-h-[44px]"
                >
                  Back to Edit
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onSubmit}
                  className="studio-btn studio-btn--primary flex-1 min-h-[44px]"
                >
                  {isSubmitting ? 'Saving & Syncing...' : 'Confirm & Save'}
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              className="p-5 sm:p-6 space-y-4 text-xs max-h-[80vh] overflow-y-auto"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Buyer Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tunde Williams"
                    value={form.customerName}
                    onChange={(e) =>
                      onChangeForm({ ...form, customerName: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +234 803 000 0000"
                    value={form.phone}
                    onChange={(e) =>
                      onChangeForm({ ...form, phone: e.target.value })
                    }
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Email (Optional)</label>
                  <input
                    type="email"
                    placeholder="buyer@example.com"
                    value={form.email}
                    onChange={(e) =>
                      onChangeForm({ ...form, email: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>State *</label>
                  <input
                    type="text"
                    required
                    value={form.state}
                    onChange={(e) =>
                      onChangeForm({ ...form, state: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>City or Area *</label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) =>
                      onChangeForm({ ...form, city: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Delivery Address *</label>
                  <input
                    type="text"
                    required
                    placeholder="Street, estate, or landmark"
                    value={form.address}
                    onChange={(e) =>
                      onChangeForm({ ...form, address: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[var(--hairline)]">
                <div>
                  <label className={labelClass}>Style</label>
                  <select
                    value={form.productName}
                    onChange={(e) => {
                      const newName = e.target.value;
                      const unitPrice = getProductUnitPrice(newName);
                      const matched = products.find((p) => p.name === newName);
                      onChangeForm({
                        ...form,
                        productName: newName,
                        colour:
                          matched?.colours?.[0]?.name ||
                          matched?.colour ||
                          form.colour,
                        total: calculateTotal(
                          unitPrice,
                          form.quantity,
                          form.applyBlackFridayDiscount
                        ),
                      });
                    }}
                    className={inputClass}
                  >
                    {products.map((p) => (
                      <option key={p.slug} value={p.name}>
                        {p.name} (₦{p.price.toLocaleString()})
                        {p.restocking ? ' · Restocking' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Colour</label>
                  <select
                    value={form.colour}
                    onChange={(e) =>
                      onChangeForm({ ...form, colour: e.target.value })
                    }
                    className={inputClass}
                  >
                    {colourOptions.map((col) => (
                      <option key={col} value={col}>
                        {col}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Worldwide Size</label>
                  <select
                    value={form.size}
                    onChange={(e) =>
                      onChangeForm({ ...form, size: e.target.value })
                    }
                    className={inputClass}
                  >
                    {WORLDWIDE_WOMEN_SIZES.map((spec) => (
                      <option key={spec.eu} value={spec.eu}>
                        {formatCompactInternationalSize(spec.eu)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Quantity</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={form.quantity}
                    onChange={(e) => {
                      const qty = Math.max(1, Number(e.target.value) || 1);
                      const unitPrice = getProductUnitPrice(form.productName);
                      onChangeForm({
                        ...form,
                        quantity: qty,
                        total: calculateTotal(
                          unitPrice,
                          qty,
                          form.applyBlackFridayDiscount
                        ),
                      });
                    }}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>

                <div>
                  <label className={labelClass}>Total Paid (₦)</label>
                  <input
                    type="number"
                    value={form.total}
                    onChange={(e) =>
                      onChangeForm({ ...form, total: Number(e.target.value) })
                    }
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>

                <div>
                  <label className={labelClass}>Channel</label>
                  <select
                    value={form.paymentMethod}
                    onChange={(e) =>
                      onChangeForm({ ...form, paymentMethod: e.target.value })
                    }
                    className={inputClass}
                  >
                    <option value="Direct Bank Transfer">Bank Transfer</option>
                    <option value="WhatsApp Order">WhatsApp Order</option>
                    <option value="Instagram DM">Instagram DM</option>
                    <option value="Cash on Delivery">Cash on Delivery</option>
                    <option value="Pop-up Showroom">Studio Visit</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[var(--surface-sunken)] text-[var(--ink-primary)] border border-[var(--hairline)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.applyBlackFridayDiscount}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    const unitPrice = getProductUnitPrice(form.productName);
                    onChangeForm({
                      ...form,
                      applyBlackFridayDiscount: checked,
                      total: calculateTotal(unitPrice, form.quantity, checked),
                    });
                  }}
                  className="w-4 h-4 accent-[var(--ink-secondary)]"
                />
                <span className="text-xs">
                  Apply <span className="font-medium">25% promo discount</span> to pair pricing
                </span>
              </label>

              <div>
                <label className={labelClass}>Courier Note (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Confirmed transfer, deliver before 4pm"
                  value={form.deliveryNotes}
                  onChange={(e) =>
                    onChangeForm({ ...form, deliveryNotes: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div className="flex gap-2.5 pt-3 border-t border-[var(--hairline)]">
                <button
                  type="button"
                  onClick={onClose}
                  className="studio-btn studio-btn--action flex-1 min-h-[42px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="studio-btn studio-btn--primary flex-1 min-h-[42px]"
                >
                  Review &amp; Save
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
