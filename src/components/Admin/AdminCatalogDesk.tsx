'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  PlusCircle,
  Eye,
  EyeOff,
  ExternalLink,
  Edit3,
  Trash2,
  Check,
} from 'lucide-react';
import { Product } from '@/types/commerce';

interface AdminCatalogDeskProps {
  products: Product[];
  loading: boolean;
  onOpenAddModal: () => void;
  onOpenEditModal: (product: Product) => void;
  onToggleVisibility: (slug: string, currentHidden?: boolean) => void;
  onToggleRestocking: (slug: string, currentRestocking?: boolean) => void;
  onInlineSavePriceStock: (slug: string, price: number, stock: number) => Promise<void>;
  onRequestDelete: (product: Product) => void;
}

const CAT_LABELS: Record<string, string> = {
  flats: 'Flats',
  platforms: 'Platforms',
  men: 'Men',
  couples: 'Couples',
};

export function AdminCatalogDesk({
  products,
  loading,
  onOpenAddModal,
  onOpenEditModal,
  onToggleVisibility,
  onToggleRestocking,
  onInlineSavePriceStock,
  onRequestDelete,
}: AdminCatalogDeskProps) {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [catFilter, setCatFilter] = useState<string>('all');
  const [editPrice, setEditPrice] = useState<number>(22000);
  const [editStock, setEditStock] = useState<number>(10);
  const [saving, setSaving] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  const filtered =
    catFilter === 'all' ? products : products.filter((p) => p.category === catFilter);
  const selected = filtered.find((p) => p.slug === selectedSlug) || filtered[0] || null;

  useEffect(() => {
    if (selected) {
      setEditPrice(selected.price);
      setEditStock(selected.stock);
      setSavedFlag(false);
    }
  }, [selected?.slug, selected?.price, selected?.stock]);

  const handleSaveInline = async () => {
    if (!selected || saving) return;
    setSaving(true);
    try {
      await onInlineSavePriceStock(selected.slug, Number(editPrice), Number(editStock));
      setSavedFlag(true);
      setTimeout(() => setSavedFlag(false), 1800);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-[12px] overflow-hidden shadow-[var(--shadow-card)]">
      {/* Toolbar */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--hairline)] flex flex-wrap items-center justify-between gap-3 bg-[var(--surface-toolbar)]">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { id: 'all', label: `All (${products.length})` },
            { id: 'flats', label: 'Flats' },
            { id: 'platforms', label: 'Platforms' },
            { id: 'men', label: 'Men' },
            { id: 'couples', label: 'Couples' },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCatFilter(c.id)}
              className={`px-3 py-1.5 rounded-[7px] text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                catFilter === c.id
                  ? 'bg-[var(--ink-primary)] text-[var(--surface-elevated)]'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {c.label}
            </button>
          ))}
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

      {/* Split-Pane Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px]">
        {/* Left List */}
        <div className="lg:col-span-5 lg:border-r border-[var(--hairline)] divide-y divide-[var(--hairline)] max-h-[560px] overflow-y-auto">
          {loading ? (
            <div className="p-6 text-xs text-[var(--ink-muted)]">Loading catalog...</div>
          ) : (
            filtered.map((p) => {
              const isSelected = selected?.slug === p.slug;
              const isHidden = Boolean(p.hidden) || p.publish_status === 'draft';
              const isRestocking = Boolean(p.restocking) || p.stock <= 0;
              const thumb = p.images[0]?.src || '/images/catalog/flats/flat-colourblock-green-cream.jpg';
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => setSelectedSlug(p.slug)}
                  className={`w-full text-left px-4 py-3 flex items-center gap-3 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[var(--surface-canvas)]'
                      : 'hover:bg-[var(--surface-raised)]'
                  }`}
                >
                  <div className="relative w-11 h-14 bg-[var(--bone)] rounded-[6px] overflow-hidden shrink-0">
                    <Image
                      src={thumb}
                      alt={p.name}
                      fill
                      unoptimized={thumb.includes('/images/catalog/')}
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-[var(--ink-primary)] truncate">
                      {p.name}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)]">
                      {CAT_LABELS[p.category || 'flats'] || 'Style'}
                      {isHidden ? ' (Hidden)' : isRestocking ? ' (Restocking)' : ''}
                    </div>
                  </div>
                  <div className="text-right shrink-0 space-y-0.5">
                    <div className="text-xs font-mono font-semibold text-[var(--ink-primary)] tabular-nums">
                      ₦{p.price.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] tabular-nums">
                      {p.stock} left
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Live Inline Editor */}
        <div className="lg:col-span-7 p-5 sm:p-6 bg-[var(--surface-elevated)]">
          {!selected ? (
            <div className="h-full flex items-center justify-center text-xs text-[var(--ink-muted)]">
              Select a style to edit price, stock, or availability.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-start gap-4 border-b border-[var(--hairline)] pb-5">
                <div className="relative w-20 h-24 bg-[var(--bone)] rounded-[8px] overflow-hidden shrink-0">
                  <Image
                    src={selected.images[0]?.src || '/images/catalog/flats/flat-colourblock-green-cream.jpg'}
                    alt={selected.name}
                    fill
                    unoptimized
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
                    {selected.name}
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {CAT_LABELS[selected.category || 'flats'] || 'Style'}, {selected.colour}
                  </p>
                  <Link
                    href={`/shop/${selected.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-primary)] underline underline-offset-2 pt-1"
                  >
                    <span>View on store</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {/* Inline Price + Stock Editor */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label htmlFor="inline-price" className="text-xs font-medium text-[var(--ink-muted)] block">
                    Price (₦)
                  </label>
                  <input
                    id="inline-price"
                    type="number"
                    min={1000}
                    step={500}
                    value={editPrice}
                    onChange={(e) => setEditPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[var(--surface-raised)] border border-[var(--hairline-strong)] rounded-[8px] text-sm font-mono text-[var(--ink-primary)] focus:outline-none focus:border-[var(--ink-primary)]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="inline-stock" className="text-xs font-medium text-[var(--ink-muted)] block">
                    Total stock
                  </label>
                  <input
                    id="inline-stock"
                    type="number"
                    min={0}
                    value={editStock}
                    onChange={(e) => setEditStock(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[var(--surface-raised)] border border-[var(--hairline-strong)] rounded-[8px] text-sm font-mono text-[var(--ink-primary)] focus:outline-none focus:border-[var(--ink-primary)]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={
                    saving ||
                    (Number(editPrice) === selected.price &&
                      Number(editStock) === selected.stock)
                  }
                  onClick={handleSaveInline}
                  className="studio-btn studio-btn--primary px-5 disabled:opacity-45"
                >
                  {savedFlag ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Saved to cloud</span>
                    </>
                  ) : (
                    <span>{saving ? 'Saving...' : 'Save price & stock'}</span>
                  )}
                </button>
                {(Number(editPrice) !== selected.price ||
                  Number(editStock) !== selected.stock) &&
                  !saving && (
                    <span className="text-xs text-amber-800 font-medium">
                      Unsaved changes
                    </span>
                  )}
              </div>

              {/* One-Click Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--hairline)]">
                <button
                  type="button"
                  onClick={() => onToggleRestocking(selected.slug, selected.restocking)}
                  className="p-3.5 bg-[var(--surface-raised)] rounded-[10px] flex items-center justify-between text-left cursor-pointer hover:bg-[var(--surface-hover)] transition-colors"
                >
                  <div>
                    <div className="text-xs font-medium text-[var(--ink-primary)]">Availability</div>
                    <div className="text-[11px] text-[var(--ink-muted)]">
                      {selected.restocking ? 'Paused (restocking)' : 'Open for orders'}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[11px] font-medium rounded-[6px] border ${
                      selected.restocking
                        ? 'bg-amber-50 text-amber-950 border-amber-200'
                        : 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    }`}
                  >
                    {selected.restocking ? 'Paused' : 'Open'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleVisibility(selected.slug, selected.hidden)}
                  className="p-3.5 bg-[var(--surface-raised)] rounded-[10px] flex items-center justify-between text-left cursor-pointer hover:bg-[var(--surface-hover)] transition-colors"
                >
                  <div>
                    <div className="text-xs font-medium text-[var(--ink-primary)]">Visibility</div>
                    <div className="text-[11px] text-[var(--ink-muted)]">
                      {selected.hidden ? 'Hidden from store' : 'Live on store'}
                    </div>
                  </div>
                  {selected.hidden ? (
                    <EyeOff className="w-4 h-4 text-[var(--ink-muted)]" />
                  ) : (
                    <Eye className="w-4 h-4 text-emerald-700" />
                  )}
                </button>
              </div>

              {/* Secondary Full Actions */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenEditModal(selected)}
                  className="studio-btn studio-btn--action"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit photos &amp; details</span>
                </button>

                <button
                  type="button"
                  onClick={() => onRequestDelete(selected)}
                  className="studio-btn studio-btn--danger ml-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
