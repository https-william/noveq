'use client';

import React from 'react';
import { X } from 'lucide-react';
import { Product } from '@/types/commerce';
import { WORLDWIDE_WOMEN_SIZES } from '@/config/sizing';

interface AdminQuickStockModalProps {
  product: Product;
  isSaving: boolean;
  onChangeProduct: (updated: Product) => void;
  onClose: () => void;
  onSave: (e: React.FormEvent) => void;
}

export function AdminQuickStockModal({
  product,
  isSaving,
  onChangeProduct,
  onClose,
  onSave,
}: AdminQuickStockModalProps) {
  const existingSizes = product.sizes || [];
  const hasMissingWorldwideSizes = WORLDWIDE_WOMEN_SIZES.some(
    (spec) => !existingSizes.some((s) => s.size === spec.eu)
  );

  const handleAddMissingWorldwideSizes = () => {
    const map = new Map(existingSizes.map((s) => [s.size, s]));
    const fullSizes = WORLDWIDE_WOMEN_SIZES.map((spec) => {
      const existing = map.get(spec.eu);
      return (
        existing || {
          size: spec.eu,
          available: true,
          stockCount: 2,
        }
      );
    });
    const newTotal = fullSizes.reduce((sum, s) => sum + s.stockCount, 0);
    onChangeProduct({
      ...product,
      sizes: fullSizes,
      stock: newTotal,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-stock-title"
      className="fixed inset-0 z-[var(--z-modal)] bg-[var(--ink-primary)]/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="max-w-lg w-full my-8 p-1.5 rounded-[26px] bg-[var(--surface-raised)] border border-[var(--hairline)] shadow-[0_24px_64px_-16px_rgba(42,27,21,0.24)]">
        <div className="bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-[20px] overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[var(--hairline)] bg-[var(--surface-sunken)] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[11px] font-medium text-[var(--ink-muted)] block">
                Stock &amp; Pricing
              </span>
              <h3
                id="quick-stock-title"
                className="font-editorial text-2xl font-normal text-[var(--ink-primary)] truncate"
              >
                {product.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close stock editor"
              className="press-tactile p-1.5 hover:bg-[var(--surface-hover)] rounded-full min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4 text-[var(--ink-primary)]" />
            </button>
          </div>

          <form onSubmit={onSave} className="p-5 sm:p-6 space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                  Regular Price (₦)
                </label>
                <input
                  type="number"
                  min={1000}
                  step={500}
                  required
                  value={product.price}
                  onChange={(e) =>
                    onChangeProduct({ ...product, price: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2.5 bg-[var(--surface-sunken)] border border-[var(--hairline-strong)] rounded-xl font-mono font-medium tabular-nums text-[var(--ink-primary)] text-sm min-h-[44px] focus:outline-none focus:border-[var(--ink-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                  Total Pairs Left
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={product.stock}
                  onChange={(e) =>
                    onChangeProduct({ ...product, stock: Number(e.target.value) })
                  }
                  className="w-full px-3.5 py-2.5 bg-[var(--surface-sunken)] border border-[var(--hairline-strong)] rounded-xl font-mono font-medium tabular-nums text-[var(--ink-primary)] text-sm min-h-[44px] focus:outline-none focus:border-[var(--ink-primary)]"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[var(--hairline)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-xs font-medium text-[var(--ink-secondary)]">
                  Pairs Per Size (EU 34 to 44)
                </label>
                {hasMissingWorldwideSizes && (
                  <button
                    type="button"
                    onClick={handleAddMissingWorldwideSizes}
                    className="text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] underline underline-offset-2 cursor-pointer"
                  >
                    Expand to full EU 34 to 44 range
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[260px] overflow-y-auto pr-1">
                {existingSizes.map((sz, idx) => (
                  <div
                    key={sz.size}
                    className="p-2 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-xl text-center"
                  >
                    <div className="font-medium text-[11px] text-[var(--ink-primary)]">
                      {sz.size}
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={99}
                      aria-label={`Stock for ${sz.size}`}
                      value={sz.stockCount}
                      onChange={(e) => {
                        const updatedCount = Math.max(
                          0,
                          Number(e.target.value) || 0
                        );
                        const updatedSizes = [...existingSizes];
                        updatedSizes[idx] = {
                          ...sz,
                          stockCount: updatedCount,
                          available: updatedCount > 0,
                        };
                        const newTotal = updatedSizes.reduce(
                          (sum, s) => sum + s.stockCount,
                          0
                        );
                        onChangeProduct({
                          ...product,
                          sizes: updatedSizes,
                          stock: newTotal,
                        });
                      }}
                      className="w-full text-center px-1 py-1.5 mt-1 bg-[var(--surface-elevated)] border border-[var(--hairline-strong)] rounded-lg font-mono font-medium tabular-nums text-xs text-[var(--ink-primary)]"
                    />
                  </div>
                ))}
              </div>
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
                disabled={isSaving}
                className="studio-btn studio-btn--primary flex-1 min-h-[42px]"
              >
                {isSaving ? 'Saving to cloud...' : 'Save Stock & Price'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
