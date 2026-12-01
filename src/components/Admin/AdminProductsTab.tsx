'use client';

import React from 'react';
import Image from 'next/image';
import {
  PlusCircle,
  Layers,
  Eye,
  EyeOff,
  Clock,
  CheckCircle2,
  Edit3,
  Trash2,
  Package,
} from 'lucide-react';
import { Product } from '@/types/commerce';

interface AdminProductsTabProps {
  products: Product[];
  productsLoading: boolean;
  onOpenAddModal: () => void;
  onToggleVisibility: (slug: string, currentHidden?: boolean) => void;
  onToggleRestocking: (slug: string, currentRestocking?: boolean) => void;
  onOpenQuickStock: (product: Product) => void;
  onOpenEditModal: (product: Product) => void;
  onRequestDeleteProduct: (product: Product) => void;
}

export function AdminProductsTab({
  products,
  productsLoading,
  onOpenAddModal,
  onToggleVisibility,
  onToggleRestocking,
  onOpenQuickStock,
  onOpenEditModal,
  onRequestDeleteProduct,
}: AdminProductsTabProps) {
  return (
    <div className="bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-2xl space-y-5 p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--hairline)]">
        <div>
          <h2 className="font-editorial text-2xl font-normal text-[var(--ink-primary)] text-balance">
            Catalog, Sizing &amp; Availability
          </h2>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5 text-pretty">
            Changes save straight to Supabase Storage and refresh the live storefront immediately.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="studio-btn studio-btn--primary px-5 min-h-[40px]"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Add Style</span>
        </button>
      </div>

      {productsLoading ? (
        <div
          className="grid grid-cols-1 lg:grid-cols-2 gap-4"
          aria-busy="true"
          aria-label="Loading products"
        >
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="border border-[var(--hairline)] rounded-2xl p-5 bg-[var(--surface-sunken)] animate-pulse space-y-4"
            >
              <div className="flex gap-4 items-start">
                <div className="w-20 h-24 bg-[var(--surface-active)] rounded-xl shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-2/3 bg-[var(--surface-active)] rounded" />
                  <div className="h-3 w-1/2 bg-[var(--surface-hover)] rounded" />
                </div>
              </div>
              <div className="h-12 w-full bg-[var(--surface-hover)] rounded-xl" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="py-16 text-center text-xs text-[var(--ink-muted)] space-y-3 border border-dashed border-[var(--hairline-strong)] rounded-2xl bg-[var(--surface-sunken)] p-6">
          <Layers className="w-7 h-7 text-[var(--ink-faint)] mx-auto" />
          <div className="space-y-1">
            <p className="font-medium text-[var(--ink-primary)] text-sm">
              No footwear styles in catalog
            </p>
            <p>Add your first silhouette to publish it on the NOVEQ storefront.</p>
          </div>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="studio-btn studio-btn--primary"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Style</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {products.map((product) => {
            const isHidden =
              product.hidden || product.publish_status === 'draft';
            const isRestocking =
              Boolean(product.restocking) ||
              product.stock <= 0 ||
              product.sizes.every((s) => !s.available);

            return (
              <div
                key={product.slug}
                className={`border rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-4 transition-[border-color,background-color] duration-[150ms] ${
                  isHidden
                    ? 'border-[var(--hairline)] bg-[var(--surface-sunken)] opacity-85'
                    : 'border-[var(--hairline)] bg-[var(--surface-elevated)] hover:border-[var(--hairline-strong)]'
                }`}
              >
                {/* Top: Image + Title + Live Badges */}
                <div className="flex gap-4 items-start">
                  <div className="relative w-20 h-24 bg-[var(--surface-canvas)] border border-[var(--hairline)] rounded-xl shrink-0 overflow-hidden">
                    <Image
                      src={
                        product.images[0]?.src ||
                        '/images/products/the-weave-black.jpg'
                      }
                      alt={product.name}
                      fill
                      unoptimized={Boolean(
                        product.images[0]?.src?.startsWith('data:') ||
                          product.images[0]?.src?.startsWith('http')
                      )}
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-editorial text-xl font-normal text-[var(--ink-primary)] truncate">
                        {product.name}
                      </h3>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium border ${
                            isRestocking
                              ? 'bg-amber-50 text-amber-900 border-amber-200/90'
                              : 'bg-emerald-50 text-emerald-900 border-emerald-200/90'
                          }`}
                        >
                          {isRestocking ? 'Restocking Soon' : 'Open'}
                        </span>
                        {isHidden && (
                          <span className="text-[11px] px-2.5 py-0.5 rounded-full font-medium bg-stone-100 text-stone-700 border border-stone-300">
                            Hidden
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-[11px] text-[var(--ink-muted)] font-mono truncate">
                      /{product.slug} · {product.colour}
                    </div>

                    <div className="flex flex-wrap items-baseline gap-2.5 pt-0.5">
                      <span className="text-base font-medium font-mono text-[var(--ink-primary)] tabular-nums">
                        ₦{product.price.toLocaleString()}
                      </span>
                      <span className="text-[11px] text-[var(--ink-faint)] font-mono tabular-nums">
                        {product.colours && product.colours.length > 1
                          ? `${product.colours.length} colourways`
                          : '1 colourway'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Middle: Stock Summary & EU 34-44 Sizes */}
                <div className="p-3.5 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="font-medium text-[var(--ink-muted)]">
                      Size Breakdown (EU 34 to 44)
                    </span>
                    <span
                      className={`font-mono font-medium tabular-nums ${
                        product.stock <= 2
                          ? 'text-[var(--severity-critical)]'
                          : 'text-[var(--ink-primary)]'
                      }`}
                    >
                      {product.stock} pairs left
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(product.sizes || []).map((sz) => (
                      <span
                        key={sz.size}
                        className={`px-2 py-0.5 text-[11px] font-mono tabular-nums rounded-md border ${
                          sz.stockCount > 0 && sz.available
                            ? 'bg-[var(--surface-elevated)] border-[var(--hairline)] text-[var(--ink-primary)]'
                            : 'bg-transparent border-[var(--hairline)] text-[var(--ink-faint)] line-through'
                        }`}
                      >
                        {sz.size.replace('EU ', '')}: {sz.stockCount}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bottom Action Controls */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--hairline)]">
                  <button
                    type="button"
                    onClick={() =>
                      onToggleRestocking(product.slug, Boolean(product.restocking))
                    }
                    className={`press-tactile flex-1 min-w-[136px] py-2 px-3 text-xs font-medium rounded-full border transition-[background-color,border-color,transform] duration-[150ms] flex items-center justify-center gap-1.5 min-h-[38px] cursor-pointer ${
                      isRestocking
                        ? 'bg-emerald-50/80 text-emerald-900 border-emerald-200/90 hover:bg-emerald-100/70'
                        : 'bg-amber-50/80 text-amber-950 border-amber-200/90 hover:bg-amber-100/70'
                    }`}
                  >
                    {isRestocking ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Mark Open</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-3.5 h-3.5 text-amber-700" />
                        <span>Set Restocking</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenQuickStock(product)}
                    className="studio-btn studio-btn--action"
                  >
                    <Package className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                    <span>Stock</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onToggleVisibility(product.slug, product.hidden)
                    }
                    className="studio-btn studio-btn--action"
                    title={isHidden ? 'Show on storefront' : 'Hide from storefront'}
                  >
                    {isHidden ? (
                      <>
                        <Eye className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Show</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                        <span>Hide</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenEditModal(product)}
                    className="studio-btn studio-btn--action"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRequestDeleteProduct(product)}
                    aria-label={`Delete ${product.name}`}
                    className="studio-btn studio-btn--danger px-2.5 min-w-[38px]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
