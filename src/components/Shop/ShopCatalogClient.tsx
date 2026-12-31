'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import ProductCard from '@/components/Product/ProductCard';
import { MaisonCharmLoader } from '@/components/ui/MaisonCharmLoader';
import { DROP_001_PRODUCTS } from '@/data/products';
import { Product } from '@/types/commerce';
import { SlidersHorizontal, RotateCcw, X, ArrowRight } from 'lucide-react';

interface ShopCatalogClientProps {
  eyebrow?: string;
  title?: string;
  intro?: string;
  isDropCampaign?: boolean;
  initialProducts?: Product[];
}

function ShopCatalogInner({
  eyebrow,
  title,
  intro,
  isDropCampaign = false,
  initialProducts,
}: ShopCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = (searchParams?.get('q') || '').trim();

  const [products, setProducts] = useState<Product[]>(
    initialProducts && initialProducts.length > 0 ? initialProducts : DROP_001_PRODUCTS
  );

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      })
      .catch(() => {});
  }, []);

  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams?.get('category') || 'all'
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    searchParams?.get('size') || 'all'
  );
  const [selectedColour, setSelectedColour] = useState<string>(
    searchParams?.get('colour') || 'all'
  );
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);

  const sizes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.sizes.forEach((s) => set.add(s.size)));
    return Array.from(set).sort((a, b) => {
      const numA = parseInt(a.replace(/\D+/g, ''), 10) || 0;
      const numB = parseInt(b.replace(/\D+/g, ''), 10) || 0;
      return numA - numB;
    });
  }, [products]);

  const shadeSwatches = useMemo(() => {
    const map = new Map<string, { name: string; hex: string; count: number }>();
    products.forEach((p) => {
      const seenForProduct = new Set<string>();
      const entries = p.colours?.length
        ? p.colours.map((c) => ({ name: c.name, hex: c.hex }))
        : [{ name: p.colour, hex: p.colourHex || '#141414' }];

      entries.forEach((entry) => {
        if (seenForProduct.has(entry.name)) return;
        seenForProduct.add(entry.name);
        const existing = map.get(entry.name);
        if (existing) {
          existing.count += 1;
        } else {
          map.set(entry.name, { name: entry.name, hex: entry.hex, count: 1 });
        }
      });
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [products]);

  const activeSwatchHex =
    selectedColour !== 'all'
      ? shadeSwatches.find((s) => s.name === selectedColour)?.hex || null
      : null;

  const filteredProducts = useMemo(() => {
    const qLower = urlQuery.toLowerCase();
    return products.filter((product) => {
      if (qLower) {
        const haystack = [
          product.name,
          product.colour,
          product.collection,
          product.description,
          product.material,
          'leather pams',
          ...(product.colours?.map((c) => c.name) || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(qLower)) return false;
      }

      if (onlyAvailable && product.stock <= 0) return false;

      if (selectedCategory !== 'all' && product.category !== selectedCategory) return false;

      if (selectedColour !== 'all') {
        const hasColour =
          product.colour === selectedColour ||
          (product.colours?.some((c) => c.name === selectedColour) ?? false);
        if (!hasColour) return false;
      }

      if (selectedSize !== 'all') {
        const hasSize = product.sizes.some(
          (s) => s.size === selectedSize && (!onlyAvailable || s.available)
        );
        if (!hasSize) return false;
      }

      return true;
    });
  }, [products, urlQuery, selectedCategory, selectedSize, selectedColour, onlyAvailable]);

  const hasActiveFilters =
    Boolean(urlQuery) ||
    selectedCategory !== 'all' ||
    selectedSize !== 'all' ||
    selectedColour !== 'all' ||
    onlyAvailable;

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedSize('all');
    setSelectedColour('all');
    setOnlyAvailable(false);
    if (urlQuery) {
      router.replace('/shop', { scroll: false });
    }
  };

  const count = filteredProducts.length;
  const totalCount = products.length;

  return (
    <div className="bg-bone text-ink-black">
      {/* Header Band (Clean Gallery Framing, Zero Eyebrows, Zero Middots) */}
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-8 sm:pt-10 pb-6 border-b border-ink-black/12">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-normal tracking-[-0.02em] text-ink-black leading-[1.1]">
            {title || 'Handcrafted Leather Slippers'}
          </h1>
          <span className="text-xs text-muted-taupe tabular-nums">
            {count} of {totalCount} {totalCount === 1 ? 'style' : 'styles'}
          </span>
        </div>

        <p className="mt-2 text-sm text-muted-taupe font-normal max-w-2xl leading-relaxed text-pretty">
          {intro ||
            'Handcrafted Nigerian leather slippers for women, men, and couples, finished with our stitched uppercase NOVEQ woven heel label.'}
        </p>

        {/* Clean Category Switcher */}
        <div
          role="tablist"
          aria-label="Filter by slipper category"
          className="scroll-fade-x mt-6 flex items-center gap-6 border-t border-ink-black/10 pt-4 whitespace-nowrap"
        >
          {[
            { id: 'all', label: 'All styles' },
            { id: 'flats', label: 'Flats' },
            { id: 'platforms', label: 'Platforms' },
            { id: 'men', label: 'Men' },
            { id: 'couples', label: 'Couples' },
          ].map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`pb-2 text-sm transition-[color,border-color] duration-[160ms] cursor-pointer border-b-2 tabular-nums min-h-[40px] ${
                  active
                    ? 'text-ink-black border-ink-black font-medium'
                    : 'text-muted-taupe border-transparent hover:text-ink-black'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Leather Shade Wall & Quiet Controls (Creative Matrix Tier 2 + 3) */}
      <div
        className="border-b border-cocoa/14 transition-[background-color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
        style={{
          backgroundColor: activeSwatchHex ? `${activeSwatchHex}0F` : undefined,
        }}
      >
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-4 space-y-3">
          {/* Interactive Leather Swatch Rail */}
          <div
            role="radiogroup"
            aria-label="Filter collection by leather shade"
            className="scroll-fade-x flex items-center gap-2 overflow-x-auto pb-1 pr-6"
          >
            <button
              type="button"
              role="radio"
              aria-checked={selectedColour === 'all'}
              onClick={() => setSelectedColour('all')}
              className={`shrink-0 px-3.5 py-1.5 text-xs rounded-full border transition-[background-color,color,border-color] duration-[160ms] cursor-pointer whitespace-nowrap min-h-[34px] ${
                selectedColour === 'all'
                  ? 'bg-ink-black text-bone border-ink-black font-medium'
                  : 'bg-transparent text-muted-taupe border-cocoa/25 hover:border-ink-black hover:text-ink-black'
              }`}
            >
              All shades
            </button>

            {shadeSwatches.map((swatch) => {
              const isSelected = selectedColour === swatch.name;
              return (
                <button
                  key={swatch.name}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() =>
                    setSelectedColour(isSelected ? 'all' : swatch.name)
                  }
                  className={`shrink-0 inline-flex items-center gap-2 px-3 py-1.5 text-xs rounded-full border transition-[background-color,color,border-color,transform] duration-[160ms] cursor-pointer whitespace-nowrap min-h-[34px] active:scale-[0.97] ${
                    isSelected
                      ? 'bg-ink-black text-bone border-ink-black font-medium'
                      : 'bg-warm-white/80 text-ink-black border-cocoa/20 hover:border-ink-black'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full shrink-0 border ${
                      isSelected ? 'border-bone/70' : 'border-ink-black/20'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                    aria-hidden="true"
                  />
                  <span>{swatch.name}</span>
                  <span
                    className={`text-[11px] tabular-nums ${
                      isSelected ? 'text-bone/75' : 'text-muted-taupe'
                    }`}
                  >
                    {swatch.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Secondary Compact Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1 border-t border-cocoa/10 text-xs">
            <div className="flex flex-wrap items-center gap-4 sm:gap-5">
              <span className="inline-flex items-center gap-1.5 text-muted-taupe">
                <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                <span>Refine</span>
              </span>

              <div>
                <label htmlFor="filter-size" className="sr-only">
                  Filter by size
                </label>
                <select
                  id="filter-size"
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="py-1.5 pr-6 pl-2 bg-transparent border-b border-cocoa/30 text-ink-black text-xs rounded-none focus:outline-none focus:border-ink-black transition-colors cursor-pointer"
                >
                  <option value="all">All sizes</option>
                  {sizes.map((sz) => (
                    <option key={sz} value={sz}>
                      {sz}
                    </option>
                  ))}
                </select>
              </div>

              <label className="inline-flex items-center gap-2 cursor-pointer select-none py-1.5 text-ink-black/85 hover:text-ink-black transition-colors">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="w-3.5 h-3.5 accent-espresso rounded-none"
                />
                <span>In stock</span>
              </label>

              {urlQuery && (
                <button
                  type="button"
                  onClick={() => router.replace('/shop', { scroll: false })}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-warm-white border border-cocoa/25 text-ink-black text-xs cursor-pointer"
                >
                  <span>&ldquo;{urlQuery}&rdquo;</span>
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              )}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-xs text-cocoa hover:text-ink-black border-b border-cocoa/40 pb-0.5 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <span className="text-xs text-muted-taupe tabular-nums">
              Handcrafted in Lagos, EU 34 to EU 46
            </span>
          </div>
        </div>
      </div>

      {/* Gap-Free Symmetric Hairline-Divided Catalog Grid */}
      <div className="border-b border-cocoa/14">
        {filteredProducts.length === 0 ? (
          <div className="max-w-2xl mx-auto py-20 px-6 text-center space-y-5">
            <p className="font-editorial text-2xl text-ink-black font-normal">
              No slippers match your current selection.
            </p>
            <p className="text-sm text-muted-taupe leading-relaxed">
              Try clearing a filter to browse the complete NOVEQ collection.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center justify-center px-7 py-3 bg-ink-black text-[var(--noveq-ivory)] text-[11px] uppercase tracking-[0.2em] font-medium hover:bg-espresso rounded-none transition-colors cursor-pointer"
            >
              View All Silhouettes
            </button>
          </div>
        ) : (
          <div
            className={`max-w-[1440px] mx-auto grid grid-cols-1 ${
              count === 1
                ? 'md:grid-cols-1 max-w-2xl'
                : count === 2
                ? 'md:grid-cols-2 md:divide-x md:divide-cocoa/14'
                : 'sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {filteredProducts.map((product, idx) => (
              <div key={product.slug} className="px-6 sm:px-8 lg:px-10 pt-8 pb-8 border-b border-cocoa/14">
                <ProductCard
                  product={product}
                  priority={idx < 3}
                  preferredColour={selectedColour !== 'all' ? selectedColour : undefined}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Calm Tonal Benchcraft Band (Zero dark island inside cream page) */}
      <div className="bg-warm-white border-b border-cocoa/14">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-12 sm:py-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="text-[10px] uppercase tracking-[0.24em] text-cocoa font-medium block">
              Lagos Benchcraft Assurance
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl text-ink-black font-normal leading-snug">
              Small-batch leather, checked by hand.
            </h2>
            <p className="text-sm text-muted-taupe leading-relaxed">
              Every pair is cut from soft Nigerian leather, finished gently with natural wax, and delivered nationwide within 7 business days.
            </p>
          </div>

          <Link
            href="/story"
            className="group inline-flex items-center gap-2 pb-1 text-[11px] uppercase tracking-[0.22em] font-medium text-ink-black border-b border-ink-black/60 hover:border-ink-black transition-[color,border-color] duration-[180ms] whitespace-nowrap"
          >
            <span>Read Our Story</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-[200ms] group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Calm 2-Column Hairline FAQ Index */}
      <div className="bg-bone">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 py-16 sm:py-20 space-y-10">
          <div className="max-w-xl space-y-2">
            <span className="text-[10px] uppercase tracking-[0.24em] text-cocoa font-medium block">
              Client Guide
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl font-normal tracking-[-0.01em] text-ink-black">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8 pt-8 border-t border-cocoa/14 text-sm leading-relaxed">
            <div className="space-y-2">
              <h3 className="font-editorial text-lg text-ink-black font-normal">
                What categories does NOVEQ carry?
              </h3>
              <p className="text-muted-taupe">
                We craft four core silhouettes for women, men, and couples: Flat Slippers, Platform Slides, Men&apos;s Slides, and matched Couples Sets.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-editorial text-lg text-ink-black font-normal">
                Where are NOVEQ pairs made?
              </h3>
              <p className="text-muted-taupe">
                Every pair is handmade by skilled shoemakers in Lagos, Nigeria. We skip factory conveyor belts so each strap and sole edge is shaped, cushioned, and inspected pair by pair.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-editorial text-lg text-ink-black font-normal">
                How fast is nationwide delivery?
              </h3>
              <p className="text-muted-taupe">
                Orders placed via secure Paystack checkout enter 5 business days of benchcraft followed by 2 business days of tracked courier delivery (7 business days nationwide).
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-editorial text-lg text-ink-black font-normal">
                What sizes are available?
              </h3>
              <p className="text-muted-taupe">
                Women&apos;s and unisex styles are made to order in EU 34 to EU 44; men&apos;s slides run EU 40 to EU 46. Soft natural leather relaxes gently after 2 to 3 wears.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* FAQPage Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'What categories does NOVEQ carry?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'NOVEQ crafts Flat Slippers (₦22,000), Platform Slides (₦25,000), Men’s Slides (₦27,000), and matching Couples Sets (₦45,000) in handcrafted Nigerian leather.',
                },
              },
              {
                '@type': 'Question',
                name: 'Where are NOVEQ leather slippers made?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Every pair of NOVEQ footwear is handmade by skilled shoemakers in Lagos, Nigeria, with hands-on leather cutting, strap shaping, and our stitched uppercase NOVEQ woven heel label.',
                },
              },
              {
                '@type': 'Question',
                name: 'How do I order and how fast is nationwide delivery in Nigeria?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'You can order directly online through our secure checkout. Hand-finishing takes 5 business days, followed by 2 business days for tracked courier delivery. You will receive your order within 7 business days nationwide.',
                },
              },
              {
                '@type': 'Question',
                name: 'What sizes are available?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Women’s and unisex styles run EU 34 to EU 44; men’s slides run EU 40 to EU 46. Soft natural leather relaxes gently after 2 to 3 wears to contour comfortably to your foot width.',
                },
              },
            ],
          }),
        }}
      />
    </div>
  );
}

export default function ShopCatalogClient(props: ShopCatalogClientProps) {
  return (
    <Suspense
      fallback={
        <div className="py-28 flex justify-center">
          <MaisonCharmLoader size="md" tone="dark" label="Loading Collection" />
        </div>
      }
    >
      <ShopCatalogInner {...props} />
    </Suspense>
  );
}
