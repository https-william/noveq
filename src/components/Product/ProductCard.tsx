'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/types/commerce';
import { useBlackFriday } from '@/hooks/useBlackFriday';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  /** Colour selected on /shop Leather Swatch Rail to preview matching shade live. */
  preferredColour?: string;
}

export default function ProductCard({
  product,
  priority = false,
  preferredColour,
}: ProductCardProps) {
  const { mounted, isLive, isPreview, getUnitPrice } = useBlackFriday();
  const colours = product.colours ?? [];
  const hasMultipleColours = colours.length > 1;

  const [selectedColourIndex, setSelectedColourIndex] = useState(0);

  useEffect(() => {
    if (!preferredColour || colours.length === 0) return;
    const matchIdx = colours.findIndex(
      (c) => c.name.toLowerCase() === preferredColour.toLowerCase()
    );
    if (matchIdx >= 0) {
      setSelectedColourIndex(matchIdx);
    }
  }, [preferredColour, colours]);
  const activeColour = hasMultipleColours ? colours[selectedColourIndex] ?? colours[0] : null;

  const fallbackImage = product.images[0] || {
    src: '/images/products/the-weave-black.jpg',
    alt: product.name,
  };

  const activeImageSrc = activeColour?.imageSrc || fallbackImage.src;
  const activeImageAlt = activeColour
    ? `${product.name} in ${activeColour.name}`
    : fallbackImage.alt;

  const isRestocking =
    Boolean(product.restocking) ||
    product.stock <= 0 ||
    product.sizes.every((s) => !s.available);
  const isLowStock = !isRestocking && product.stock > 0 && product.stock <= 3;

  const showBlackFriday = mounted && isLive;
  const bfUnitPrice = getUnitPrice(product.price);
  const displayPrice = showBlackFriday ? bfUnitPrice : product.price;

  const formatNaira = (amount: number) =>
    new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: product.currency,
      maximumFractionDigits: 0,
    }).format(amount);

  const formattedPrice = formatNaira(displayPrice);
  const formattedRegularPrice = formatNaira(product.price);

  const formattedComparePrice = showBlackFriday
    ? formattedRegularPrice
    : product.compare_at_price
    ? formatNaira(product.compare_at_price)
    : null;

  const productHref =
    activeColour && selectedColourIndex > 0
      ? `/shop/${product.slug}?colour=${encodeURIComponent(activeColour.name)}`
      : `/shop/${product.slug}`;

  const handleColourHover = (idx: number) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      setSelectedColourIndex(idx);
    }
  };

  const isBrandedCatalogPlate = activeImageSrc.includes('/images/catalog/');
  const isFlatlayCutout = activeImageSrc.includes('the-bow-');

  return (
    <article className="group flex flex-col h-full bg-bone rounded-none">
      {/* Clean Gallery-Paper Studio Frame: uniform 4:5, zero repeated logo spam */}
      <Link
        href={productHref}
        className={`group/photo relative flex items-center justify-center w-full aspect-[4/5] bg-bone overflow-hidden rounded-none ${
          isBrandedCatalogPlate ? 'p-0' : isFlatlayCutout ? 'p-5 sm:p-6' : 'p-0'
        }`}
        aria-label={`Discover ${product.name}${activeColour ? ` in ${activeColour.name}` : ''}, ${formattedPrice}${isRestocking ? ' (Restocking Soon)' : ''}`}
      >
        <div className="relative w-full h-full">
          <Image
            src={activeImageSrc}
            alt={activeImageAlt}
            fill
            priority={priority}
            quality={90}
            unoptimized={activeImageSrc.startsWith('data:') || isBrandedCatalogPlate}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className={`object-center transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover/photo:scale-[1.025] ${
              isFlatlayCutout ? 'object-contain' : 'object-cover'
            } ${isRestocking ? 'opacity-85' : ''}`}
          />
        </div>

        {isRestocking && (
          <span className="absolute top-4 left-4 px-2.5 py-1 bg-warm-white/95 border border-cocoa/20 text-[10px] uppercase tracking-[0.2em] text-espresso font-medium rounded-none">
            Restocking Soon
          </span>
        )}
        {!isRestocking && showBlackFriday && (
          <span className="absolute top-4 right-4 px-2.5 py-1 bg-warm-white/95 border border-cocoa/20 text-[10px] uppercase tracking-[0.16em] text-espresso font-medium rounded-none">
            25% Off Until 8 PM{isPreview ? ' · Preview' : ''}
          </span>
        )}
      </Link>

      {/* Quiet Centered Maison Details (VCA-inspired dot indicators + single serif title + price) */}
      <div className="flex-1 px-4 pt-5 pb-6 sm:px-6 sm:pt-6 sm:pb-7 flex flex-col items-center justify-between text-center gap-2.5">
        <div className="w-full space-y-2.5">
          {/* Interactive Miniature Colour Dots */}
          {hasMultipleColours && (
            <div
              role="radiogroup"
              aria-label={`Available colours for ${product.name}`}
              className="inline-flex items-center justify-center gap-1 pb-1"
            >
              {colours.map((colour, idx) => {
                const isSelected = idx === selectedColourIndex;
                return (
                  <button
                    key={colour.name}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={`${colour.name} colourway`}
                    title={colour.name}
                    onClick={() => setSelectedColourIndex(idx)}
                    onMouseEnter={() => handleColourHover(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                        e.preventDefault();
                        setSelectedColourIndex((idx + 1) % colours.length);
                      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                        e.preventDefault();
                        setSelectedColourIndex((idx - 1 + colours.length) % colours.length);
                      }
                    }}
                    className="w-7 h-7 sm:w-6 sm:h-6 rounded-full flex items-center justify-center cursor-pointer transition-transform duration-[160ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.9]"
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full border border-ink-black/25 transition-[transform,box-shadow] duration-[160ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
                        isSelected
                          ? 'ring-1 ring-ink-black ring-offset-2 ring-offset-bone scale-100'
                          : 'opacity-70 [@media(hover:hover)]:hover:opacity-100 [@media(hover:hover)]:hover:scale-110'
                      }`}
                      style={{ backgroundColor: colour.hex }}
                    />
                  </button>
                );
              })}
            </div>
          )}

          <Link href={productHref} className="block">
            <h3 className="font-editorial font-normal text-ink-black text-[1.45rem] sm:text-[1.6rem] tracking-[-0.01em] leading-snug [@media(hover:hover)]:hover:text-cocoa transition-colors duration-[180ms]">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs text-muted-taupe font-normal leading-snug">
            <span>{activeColour?.name || product.colour}</span>
            {product.category && (
              <span className="ml-2 text-ink-black/60">
                {product.category === 'men'
                  ? 'Men'
                  : product.category === 'couples'
                  ? 'Couples Set'
                  : product.category === 'platforms'
                  ? 'Platform'
                  : 'Flat'}
              </span>
            )}
          </p>
        </div>

        <Link href={productHref} className="pt-1 space-y-1">
          <div className="flex items-baseline justify-center gap-2.5">
            <span className="text-[14px] font-medium text-ink-black tracking-wide tabular-nums">
              {formattedPrice}
            </span>
            {formattedComparePrice && (
              <span className="text-xs text-muted-taupe/70 line-through tabular-nums">
                {formattedComparePrice}
              </span>
            )}
          </div>

          {isRestocking ? (
            <p className="font-editorial italic text-sm text-muted-taupe">
              Restocking soon
            </p>
          ) : (
            isLowStock && (
              <p className="font-editorial italic text-sm text-cocoa">
                {product.stock} {product.stock === 1 ? 'pair' : 'pairs'} remaining
              </p>
            )
          )}
        </Link>
      </div>
    </article>
  );
}
