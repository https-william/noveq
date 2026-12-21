'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { X, UploadCloud, Link2, Sparkles, Star } from 'lucide-react';
import { Product, ProductCategory, ProductGender } from '@/types/commerce';

interface AdminProductFormModalProps {
  initialProduct: Product | null;
  isNew: boolean;
  isSaving: boolean;
  isUploading: boolean;
  uploadFeedback: string | null;
  onClose: () => void;
  onSave: (data: Partial<Product>, isNew: boolean) => void;
  onUploadImage: (file: File, onSuccess: (url: string) => void) => void;
}

export function AdminProductFormModal({
  initialProduct,
  isNew,
  isSaving,
  isUploading,
  uploadFeedback,
  onClose,
  onSave,
  onUploadImage,
}: AdminProductFormModalProps) {
  const [name, setName] = useState(initialProduct?.name || '');
  const [slug, setSlug] = useState(initialProduct?.slug || '');
  const [collection, setCollection] = useState(
    initialProduct?.collection || 'NOVEQ Collection'
  );
  const [category, setCategory] = useState<ProductCategory>(
    initialProduct?.category || 'flats'
  );
  const [gender, setGender] = useState<ProductGender>(
    initialProduct?.gender || 'women'
  );
  const [price, setPrice] = useState(initialProduct?.price || 22000);
  const [comparePrice, setComparePrice] = useState(
    initialProduct?.compare_at_price || 0
  );
  const [colour, setColour] = useState(initialProduct?.colour || 'Black');
  const [colourHex, setColourHex] = useState(
    initialProduct?.colourHex || '#1A1918'
  );
  const [stock, setStock] = useState(initialProduct?.stock || 11);
  const [description, setDescription] = useState(
    initialProduct?.description ||
      'Handcrafted in Lagos from soft natural leather with cushioned everyday arch support.'
  );
  const [material, setMaterial] = useState(
    initialProduct?.material ||
      'Soft natural Nigerian leather with cushioned underfoot bedding and smooth rounded edges.'
  );
  const [care, setCare] = useState(
    initialProduct?.care ||
      'Wipe with a soft dry cloth after wear and nourish lightly with clear leather balm.'
  );
  const [designNote] = useState(initialProduct?.design_note || '');
  const [hidden, setHidden] = useState(
    initialProduct?.hidden || initialProduct?.publish_status === 'draft' || false
  );
  const [restocking, setRestocking] = useState(
    Boolean(initialProduct?.restocking)
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [images, setImages] = useState<
    Array<{ src: string; alt: string; viewType: 'hero' | 'detail' | 'side' }>
  >(
    initialProduct?.images?.map((img, idx) => ({
      src: img.src,
      alt: img.alt || `NOVEQ ${initialProduct.name}`,
      viewType:
        (img.viewType as 'hero' | 'detail' | 'side') ||
        (idx === 0 ? 'hero' : 'detail'),
    })) || [
      {
        src: '/images/catalog/flats/flat-colourblock-green-cream.jpg',
        alt: 'NOVEQ Product Image',
        viewType: 'hero',
      },
    ]
  );
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [isUrlInputOpen, setIsUrlInputOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price || Number(price) <= 0) {
      setFormError('Enter both a style name and a valid Naira price to save.');
      return;
    }
    setFormError(null);

    onSave(
      {
        name: name.trim(),
        slug: slug.trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        collection,
        category,
        gender,
        price: Number(price),
        compare_at_price: comparePrice ? Number(comparePrice) : undefined,
        colour,
        colourHex,
        stock: Number(stock),
        description,
        material,
        care,
        design_note: designNote,
        hidden,
        restocking,
        publish_status: hidden ? 'draft' : 'published',
        images: images.map((i, idx) => ({
          src: i.src,
          alt: i.alt || `NOVEQ ${name}`,
          viewType: idx === 0 ? 'hero' : i.viewType || 'detail',
        })),
      },
      isNew
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    onUploadImage(file, (uploadedUrl) => {
      setImages((prev) => [
        {
          src: uploadedUrl,
          alt: `NOVEQ ${name || 'Style'} Image`,
          viewType: 'hero',
        },
        ...prev.map((img) => ({
          ...img,
          viewType: 'detail' as const,
        })),
      ]);
    });

    e.target.value = '';
  };

  const handleAddImageUrl = (urlToAdd?: string) => {
    const targetUrl = (urlToAdd || customImageUrl).trim();
    if (!targetUrl) return;

    setImages((prev) => [
      {
        src: targetUrl,
        alt: `NOVEQ ${name || 'Style'} Image`,
        viewType: prev.length === 0 ? 'hero' : 'detail',
      },
      ...prev,
    ]);
    setCustomImageUrl('');
    setIsUrlInputOpen(false);
  };

  const handleSetHero = (targetIdx: number) => {
    setImages((prev) => {
      if (targetIdx <= 0 || targetIdx >= prev.length) return prev;
      const selected = prev[targetIdx];
      const remainder = prev.filter((_, idx) => idx !== targetIdx);
      return [
        { ...selected, viewType: 'hero' },
        ...remainder.map((img) => ({ ...img, viewType: 'detail' as const })),
      ];
    });
  };

  const labelClass =
    'block text-xs font-medium text-[var(--ink-secondary)] mb-1.5';
  const inputClass =
    'w-full px-3.5 py-2.5 bg-[var(--surface-sunken)] border border-[var(--hairline-strong)] rounded-xl text-[var(--ink-primary)] min-h-[44px] focus:outline-none focus:border-[var(--ink-primary)] transition-[border-color] duration-[140ms]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
      className="fixed inset-0 z-[var(--z-modal)] bg-[var(--ink-primary)]/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="max-w-2xl w-full my-8 p-1.5 rounded-[26px] bg-[var(--surface-raised)] border border-[var(--hairline)] shadow-[0_24px_64px_-16px_rgba(42,27,21,0.24)]">
        <div className="bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-[20px] overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-[var(--hairline)] bg-[var(--surface-sunken)] flex items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-medium text-[var(--ink-muted)] block">
                Catalog Studio
              </span>
              <h3
                id="product-form-title"
                className="font-editorial text-2xl font-normal text-[var(--ink-primary)]"
              >
                {isNew
                  ? 'Add Footwear Style'
                  : `Edit ${initialProduct?.name}`}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product form"
              className="press-tactile p-1.5 hover:bg-[var(--surface-hover)] rounded-full min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4 text-[var(--ink-primary)]" />
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-5 sm:p-6 space-y-4 text-xs max-h-[80vh] overflow-y-auto"
          >
            {formError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-50/90 border border-red-200 text-red-900 text-xs"
              >
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Style Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. The Knot Slide Pam"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (isNew) {
                      setSlug(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')
                      );
                    }
                  }}
                  className={`${inputClass} font-medium`}
                />
              </div>

              <div>
                <label className={labelClass}>URL Slug</label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Price (₦) *</label>
                <input
                  type="number"
                  min={1000}
                  step={500}
                  required
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className={`${inputClass} font-mono font-medium tabular-nums`}
                />
              </div>
              <div>
                <label className={labelClass}>Compare Price (₦)</label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={comparePrice}
                  onChange={(e) => setComparePrice(Number(e.target.value))}
                  className={`${inputClass} font-mono tabular-nums text-[var(--ink-muted)]`}
                />
              </div>
              <div>
                <label className={labelClass}>Total Stock *</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={stock}
                  onChange={(e) => setStock(Number(e.target.value))}
                  className={`${inputClass} font-mono font-medium tabular-nums`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Primary Colour</label>
                <input
                  type="text"
                  value={colour}
                  onChange={(e) => setColour(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Colour Swatch</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={colourHex}
                    onChange={(e) => setColourHex(e.target.value)}
                    className="w-10 h-10 border border-[var(--hairline-strong)] rounded-lg p-0 cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={colourHex}
                    onChange={(e) => setColourHex(e.target.value)}
                    className={`${inputClass} flex-1 font-mono`}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Category</label>
                <select
                  value={category}
                  onChange={(e) => {
                    const next = e.target.value as ProductCategory;
                    setCategory(next);
                    if (isNew) {
                      if (next === 'flats') { setPrice(22000); setGender('women'); }
                      if (next === 'platforms') { setPrice(25000); setGender('women'); }
                      if (next === 'men') { setPrice(27000); setGender('men'); }
                      if (next === 'couples') { setPrice(45000); setGender('couples'); }
                    }
                  }}
                  className={inputClass}
                >
                  <option value="flats">Flat Slippers · ₦22k</option>
                  <option value="platforms">Platforms · ₦25k</option>
                  <option value="men">Men&apos;s Slides · ₦27k</option>
                  <option value="couples">Couples Sets · ₦45k</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Gender / Fit</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as ProductGender)}
                  className={inputClass}
                >
                  <option value="women">Women (EU 34–44)</option>
                  <option value="men">Men (EU 40–46)</option>
                  <option value="unisex">Unisex</option>
                  <option value="couples">Couples Set (2 pairs)</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Collection</label>
                <input
                  type="text"
                  value={collection}
                  onChange={(e) => setCollection(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Photo Manager */}
            <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-xl space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-primary)]">
                    Style Photos (Optimized WebP)
                  </label>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Photos are resized automatically and synced to Supabase Storage.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="studio-btn studio-btn--primary"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>{isUploading ? 'Uploading...' : 'Upload Photo'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsUrlInputOpen((prev) => !prev)}
                    className="studio-btn studio-btn--action"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>{isUrlInputOpen ? 'Hide Link' : 'Paste Link'}</span>
                  </button>
                </div>
              </div>

              {isUrlInputOpen && (
                <div className="p-3 bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-xl">
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="https://... or /images/products/..."
                      value={customImageUrl}
                      onChange={(e) => setCustomImageUrl(e.target.value)}
                      className="flex-1 px-3 py-2 bg-[var(--surface-sunken)] border border-[var(--hairline-strong)] rounded-xl text-xs text-[var(--ink-primary)] min-h-[40px]"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddImageUrl()}
                      disabled={!customImageUrl.trim()}
                      className="studio-btn studio-btn--primary"
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}

              {uploadFeedback && (
                <div className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200/80 p-2.5 rounded-xl font-mono flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>{uploadFeedback}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {images.map((img, idx) => {
                  const isHero = idx === 0 || img.viewType === 'hero';
                  return (
                    <div
                      key={idx}
                      className={`relative w-20 h-20 bg-[var(--surface-elevated)] border rounded-xl overflow-hidden group ${
                        isHero
                          ? 'border-[var(--ink-secondary)] ring-2 ring-[var(--ink-secondary)]/20'
                          : 'border-[var(--hairline-strong)]'
                      }`}
                    >
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        unoptimized={
                          img.src.startsWith('data:') || img.src.startsWith('http')
                        }
                        sizes="80px"
                        className="object-cover"
                      />
                      {isHero && (
                        <span className="absolute top-1 left-1 px-1.5 py-0.5 bg-[var(--ink-primary)]/90 text-[var(--surface-elevated)] text-[10px] font-medium rounded-full pointer-events-none">
                          Main
                        </span>
                      )}
                      <div className="absolute inset-0 bg-[var(--ink-primary)]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                        {!isHero && (
                          <button
                            type="button"
                            onClick={() => handleSetHero(idx)}
                            className="p-1.5 bg-[var(--surface-elevated)] text-[var(--ink-primary)] rounded-full cursor-pointer"
                            title="Make primary photo"
                          >
                            <Star className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="p-1.5 bg-[var(--oxblood)] text-[var(--surface-elevated)] rounded-full cursor-pointer"
                          title="Remove photo"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className={labelClass}>Plain Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[var(--surface-sunken)] border border-[var(--hairline-strong)] rounded-xl text-[var(--ink-primary)] focus:outline-none focus:border-[var(--ink-primary)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Leather &amp; Build</label>
                <input
                  type="text"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Care Guidance</label>
                <input
                  type="text"
                  value={care}
                  onChange={(e) => setCare(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            {/* Availability & Visibility Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-xl flex items-center justify-between gap-2">
                <div>
                  <div className="font-medium text-[var(--ink-primary)]">
                    Restocking Status
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    {restocking
                      ? 'Paused with waitlist capture'
                      : 'Open for customers to buy'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRestocking(!restocking)}
                  className={`px-3 py-1.5 rounded-full font-medium text-[11px] border cursor-pointer shrink-0 ${
                    restocking
                      ? 'bg-amber-50 text-amber-900 border-amber-200/90'
                      : 'bg-emerald-50 text-emerald-900 border-emerald-200/90'
                  }`}
                >
                  {restocking ? 'Restocking' : 'Open'}
                </button>
              </div>

              <div className="p-3.5 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-xl flex items-center justify-between gap-2">
                <div>
                  <div className="font-medium text-[var(--ink-primary)]">
                    Store Visibility
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    {hidden ? 'Hidden from store' : 'Visible in store'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setHidden(!hidden)}
                  className={`px-3 py-1.5 rounded-full font-medium text-[11px] border cursor-pointer shrink-0 ${
                    hidden
                      ? 'bg-stone-100 text-stone-700 border-stone-300'
                      : 'bg-emerald-50 text-emerald-900 border-emerald-200/90'
                  }`}
                >
                  {hidden ? 'Hidden' : 'Visible'}
                </button>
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
                {isSaving ? 'Saving...' : isNew ? 'Add Style' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
