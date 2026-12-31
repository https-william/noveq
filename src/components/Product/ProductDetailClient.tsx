'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Heart,
  ChevronDown,
  Truck,
  Check,
  Ruler,
  MessageCircle,
  AlertCircle,
} from 'lucide-react';
import { Product } from '@/types/commerce';
import { useCart } from '@/context/CartContext';
import SizeGuideModal from '@/components/Size/SizeGuideModal';
import { CustomerProofSection } from '@/components/SocialProof/CustomerProofSection';
import { MaisonCharmLoader } from '@/components/ui/MaisonCharmLoader';
import { trackEvent } from '@/lib/analytics';
import { SITE_SETTINGS } from '@/config/siteSettings';
import { formatInternationalSizeLabel, getSizeConversion } from '@/config/sizing';
import { useBlackFriday } from '@/hooks/useBlackFriday';

interface ProductDetailClientProps {
  product: Product;
}

export default function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { addToCart } = useCart();
  const { mounted, isLive, isPreview, getUnitPrice } = useBlackFriday();
  const showBlackFriday = mounted && isLive;

  const validImages = product.images.filter((img) => Boolean(img.src && img.src.trim()));
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const initialColour = product.colours?.[0]?.name || product.colour;
  const [selectedColour, setSelectedColour] = useState<string>(initialColour);

  useEffect(() => {
    if (typeof window === 'undefined' || !product.colours?.length) return;
    const requested = new URLSearchParams(window.location.search).get('colour');
    if (!requested) return;
    const match = product.colours.find(
      (c) => c.name.toLowerCase() === requested.trim().toLowerCase()
    );
    if (match) {
      setSelectedColour(match.name);
      if (match.imageSrc) {
        const imgIdx = validImages.findIndex((img) => img.src === match.imageSrc);
        if (imgIdx > -1) setActiveImageIndex(imgIdx);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.colours]);

  const isCouples = product.category === 'couples' || product.gender === 'couples';
  const isMens = product.category === 'men' || product.gender === 'men';
  const categoryLabel =
    product.category === 'flats'
      ? 'Flat Slippers'
      : product.category === 'platforms'
      ? 'Platform Slides'
      : product.category === 'men'
      ? "Men's Slides"
      : product.category === 'couples'
      ? 'Couples Sets'
      : 'Collection';
  const categoryHref = product.category ? `/shop?category=${product.category}` : '/shop';

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [herSize, setHerSize] = useState<string>('');
  const [hisSize, setHisSize] = useState<string>('');
  const [sizeError, setSizeError] = useState<string | null>(null);
  const sizeSelectRef = useRef<HTMLSelectElement>(null);

  const [charmActive, setCharmActive] = useState(
    product.charm_option.enabledByDefault || false
  );
  const [engravedName, setEngravedName] = useState('');

  const [buttonState, setButtonState] = useState<'idle' | 'loading' | 'success'>('idle');

  const [restockEmail, setRestockEmail] = useState('');
  const [restockStatus, setRestockStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [restockMessage, setRestockMessage] = useState<string | null>(null);

  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  useEffect(() => {
    trackEvent('view_item', {
      item_id: product.slug,
      item_name: `NOVEQ ${product.name}`,
      price: product.price,
      currency: product.currency,
      item_category: product.collection,
    });
  }, [product.slug, product.name, product.price, product.currency, product.collection]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null || validImages.length === 0) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) {
        setActiveImageIndex((prev) => (prev + 1) % validImages.length);
      } else {
        setActiveImageIndex((prev) => (prev - 1 + validImages.length) % validImages.length);
      }
    }
    setTouchStartX(null);
  };

  const handleSelectColour = (colourName: string, imageSrc?: string) => {
    setSelectedColour(colourName);
    if (imageSrc) {
      const matchIndex = validImages.findIndex((img) => img.src === imageSrc);
      if (matchIndex > -1) setActiveImageIndex(matchIndex);
    }
    trackEvent('select_colour', {
      item_id: product.slug,
      item_name: product.name,
      colour: colourName,
    });
  };

  const handleSelectSize = (size: string) => {
    setSelectedSize(size);
    setSizeError(null);
    trackEvent('select_size', {
      item_id: product.slug,
      item_name: `NOVEQ ${product.name}`,
      size,
      colour: selectedColour,
    });
  };

  const [openAccordion, setOpenAccordion] = useState<number | null>(1);
  const toggleAccordion = (index: number) => {
    setOpenAccordion((prev) => (prev === index ? null : index));
  };

  const isRestocking =
    Boolean(product.restocking) ||
    product.stock <= 0 ||
    product.sizes.every((s) => !s.available);
  const selectedSizeObj = product.sizes.find((s) => s.size === selectedSize);
  const isSelectedSizeAvailable = isCouples
    ? !isRestocking && Boolean(herSize && hisSize)
    : !isRestocking && (selectedSizeObj?.available ?? false);

  const handleRestockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockEmail.trim() || restockStatus === 'submitting') return;

    setRestockStatus('submitting');
    setRestockMessage(null);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: restockEmail.trim(),
          source: `restock_${product.slug}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRestockStatus('error');
        setRestockMessage(data.error || 'Please enter a valid email address.');
        return;
      }
      setRestockStatus('success');
      setRestockMessage(`Saved. We will email you as soon as ${product.name} returns.`);
      setRestockEmail('');
    } catch {
      setRestockStatus('error');
      setRestockMessage('Could not save right now. Please try again shortly.');
    }
  };

  const handleAddToBag = () => {
    if (isRestocking || buttonState !== 'idle') return;

    const effectiveSize = isCouples
      ? herSize && hisSize
        ? `Her ${herSize} / His ${hisSize}`
        : ''
      : selectedSize;

    if (!effectiveSize) {
      setSizeError(
        isCouples
          ? 'Please select both Her size and His size to add this set.'
          : 'Please select a shoe size to add to your bag.'
      );
      document.getElementById('size-selector-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (!isSelectedSizeAvailable) {
      setSizeError('Selected size is sold out. Please choose an available size.');
      document.getElementById('size-selector-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setSizeError(null);
    setButtonState('loading');
    setTimeout(() => {
      addToCart(product, effectiveSize, 1, {
        withHeartCharm: charmActive,
        engravedText: charmActive && engravedName ? engravedName.trim() : undefined,
        selectedColour,
      });

      trackEvent('add_to_cart', {
        item_id: product.slug,
        item_name: `NOVEQ ${product.name}`,
        price: product.price,
        currency: product.currency,
        quantity: 1,
        size: effectiveSize,
        item_variant: `${effectiveSize} - ${selectedColour}`,
      });

      setButtonState('success');
      setTimeout(() => {
        setButtonState('idle');
      }, 1500);
    }, 300);
  };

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

  const activeImage = validImages[activeImageIndex] || validImages[0];
  const activeIsStudioPlate = Boolean(
    activeImage?.src.includes('/images/catalog/') || activeImage?.src.includes('the-bow-')
  );
  const whatsappHref = `https://wa.me/${SITE_SETTINGS.supportContact.phone}?text=${encodeURIComponent(
    `Hello NOVEQ studio, I have a question about ${product.name} (${selectedColour}).`
  )}`;

  return (
    <div className="bg-bone text-ink-black">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-6 sm:pt-8 pb-28 sm:pb-20">
        {/* Minimal Single-Line Breadcrumb */}
        <nav aria-label="Breadcrumb" className="pb-6 text-xs text-muted-taupe">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="hover:text-ink-black transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={categoryHref} className="hover:text-ink-black transition-colors">
                {categoryLabel}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-ink-black truncate max-w-[200px] sm:max-w-none">
              {product.name}
            </li>
          </ol>
        </nav>

        {/* Asymmetric 60/40 Unframed Gallery + Purchase Column */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* ── LEFT ~58%: FOCUSED HERO PHOTO + QUIET THUMBNAIL STRIP ── */}
          <div className="lg:col-span-7 space-y-3">
            {/* Primary Hero Stage — full-bleed calm focus on the slipper */}
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative w-full aspect-[4/5] max-h-[620px] bg-bone overflow-hidden rounded-none select-none"
            >
              {activeImage && (
                <Image
                  key={activeImage.src}
                  src={activeImage.src}
                  alt={activeImage.alt}
                  fill
                  priority
                  loading="eager"
                  unoptimized={activeImage.src.startsWith('data:') || activeImage.src.includes('/images/catalog/')}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className={
                    activeImage.src.includes('the-bow-')
                      ? 'object-contain object-center p-6'
                      : activeImage.src.includes('corduroy-editorial')
                      ? 'object-cover object-bottom'
                      : 'object-cover object-center'
                  }
                />
              )}

              {/* Subtle dot indicators strictly for mobile swipe */}
              {validImages.length > 1 && (
                <div className="lg:hidden absolute bottom-4 inset-x-0 flex justify-center items-center gap-2 z-10">
                  {validImages.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      aria-label={`View image ${idx + 1}`}
                      className="p-1.5 cursor-pointer"
                    >
                      <span
                        className={`block w-2 h-2 rounded-full transition-colors ${
                          activeImageIndex === idx ? 'bg-ink-black' : 'bg-cocoa/35'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quiet Restrained Thumbnail Strip (64×80px — never competes with the Buy column) */}
            {validImages.length > 1 && (
              <div
                role="tablist"
                aria-label="Product gallery views"
                className="flex items-center gap-2.5 overflow-x-auto pt-1"
              >
                {validImages.map((img, idx) => {
                  const isActive = idx === activeImageIndex;
                  return (
                    <button
                      key={img.src}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveImageIndex(idx)}
                      aria-label={`Show ${img.viewType} view`}
                      className={`relative w-16 h-20 shrink-0 bg-bone overflow-hidden rounded-none cursor-pointer transition-opacity duration-[160ms] border-b-2 ${
                        isActive
                          ? 'opacity-100 border-ink-black'
                          : 'opacity-55 border-transparent hover:opacity-90'
                      }`}
                    >
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        unoptimized={img.src.includes('/images/catalog/')}
                        sizes="64px"
                        className={
                          img.src.includes('corduroy-editorial')
                            ? 'object-cover object-bottom'
                            : 'object-cover object-center'
                        }
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── RIGHT ~42%: AIRY STICKY PURCHASE COLUMN ── */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            {/* Title, Material Line & Transparent Price */}
            <div className="space-y-3 border-b border-ink-black/12 pb-5">
              {isRestocking && (
                <p className="text-xs font-medium text-oxblood">Restocking Soon</p>
              )}

              <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[2.6rem] font-normal tracking-[-0.015em] text-ink-black leading-[1.1] text-balance">
                {product.name}
              </h1>

              <p className="text-sm text-muted-taupe">
                {selectedColour} in soft Nigerian leather
              </p>

              <div className="flex flex-wrap items-baseline gap-3 pt-1">
                <span className="text-xl font-medium text-ink-black tabular-nums">
                  {formattedPrice}
                </span>
                {formattedComparePrice && (
                  <span className="text-sm text-muted-taupe/75 line-through tabular-nums">
                    {formattedComparePrice}
                  </span>
                )}
                {showBlackFriday && (
                  <span className="px-2 py-0.5 bg-warm-white border border-cocoa/20 text-[10px] uppercase tracking-[0.14em] text-espresso rounded-none">
                    25% off until 8 PM{isPreview ? ' (Preview)' : ''}
                  </span>
                )}
              </div>

              <p className="text-sm text-muted-taupe leading-[1.65] pt-1">
                {product.description}
              </p>
            </div>

            {/* Sharp 0px Rectangular Shade Selector */}
            <div id="colour-selector-section" className="space-y-3">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em]">
                <span className="text-muted-taupe font-medium">Leather Shade</span>
                <span className="text-ink-black font-medium">{selectedColour}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Available shoe colours">
                {(product.colours && product.colours.length > 0
                  ? product.colours
                  : [{ name: product.colour, hex: product.colourHex || '#141414', imageSrc: validImages[0]?.src }]
                ).map((c) => {
                  const isSelected = selectedColour === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectColour(c.name, c.imageSrc)}
                      className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-none border text-[11px] uppercase tracking-[0.14em] transition-[border-color,background-color] duration-[180ms] min-h-[42px] cursor-pointer ${
                        isSelected
                          ? 'border-ink-black bg-warm-white text-ink-black font-medium'
                          : 'border-cocoa/20 bg-transparent text-muted-taupe hover:border-cocoa/55 hover:text-ink-black'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-ink-black/25 shrink-0"
                        style={{ backgroundColor: c.hex }}
                        aria-hidden="true"
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector — Dual Her / His picker for Couples Sets */}
            <div id="size-selector-section" className="space-y-3 scroll-mt-24">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label
                  htmlFor={isCouples ? 'product-her-size-select' : 'product-size-select'}
                  className="text-muted-taupe font-medium"
                >
                  {isCouples ? 'Select both sizes (2 pairs included)' : isMens ? "Men's size (EU 40 to 46)" : 'Size (EU, UK, US)'}
                </label>
                <button
                  type="button"
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="text-ink-black hover:text-oxblood border-b border-ink-black/35 pb-0.5 inline-flex items-center gap-1 cursor-pointer min-h-[32px]"
                >
                  <Ruler className="w-3.5 h-3.5 stroke-[1.5]" />
                  <span>Size guide</span>
                </button>
              </div>

              {sizeError && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="p-3 bg-oxblood/8 border border-oxblood/30 text-oxblood text-xs rounded-none flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{sizeError}</span>
                </div>
              )}

              {isCouples ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor="product-her-size-select" className="block text-xs text-ink-black font-medium">
                      Her size
                    </label>
                    <select
                      id="product-her-size-select"
                      value={herSize}
                      disabled={isRestocking}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHerSize(val);
                        setSizeError(null);
                        setSelectedSize(val && hisSize ? `Her ${val} / His ${hisSize}` : '');
                      }}
                      className="w-full px-4 py-3 text-base sm:text-sm rounded-none border bg-warm-white text-ink-black border-ink-black/25 hover:border-ink-black min-h-[48px] focus:outline-none focus:border-ink-black cursor-pointer"
                    >
                      <option value="">EU 34 to 44</option>
                      {['EU 34','EU 35','EU 36','EU 37','EU 38','EU 39','EU 40','EU 41','EU 42','EU 43','EU 44'].map((sz) => (
                        <option key={sz} value={sz}>
                          {formatInternationalSizeLabel(sz)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="product-his-size-select" className="block text-xs text-ink-black font-medium">
                      His size
                    </label>
                    <select
                      id="product-his-size-select"
                      value={hisSize}
                      disabled={isRestocking}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHisSize(val);
                        setSizeError(null);
                        setSelectedSize(herSize && val ? `Her ${herSize} / His ${val}` : '');
                      }}
                      className="w-full px-4 py-3 text-base sm:text-sm rounded-none border bg-warm-white text-ink-black border-ink-black/25 hover:border-ink-black min-h-[48px] focus:outline-none focus:border-ink-black cursor-pointer"
                    >
                      <option value="">EU 40 to 46</option>
                      {['EU 40','EU 41','EU 42','EU 43','EU 44','EU 45','EU 46'].map((sz) => (
                        <option key={sz} value={sz}>
                          {sz}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <select
                    ref={sizeSelectRef}
                    id="product-size-select"
                    value={selectedSize}
                    disabled={isRestocking}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val) handleSelectSize(val);
                      else setSelectedSize('');
                    }}
                    aria-label="Choose your shoe size"
                    className={`w-full px-4 py-3 text-base sm:text-sm rounded-none border transition-[border-color,background-color] duration-[180ms] min-h-[48px] focus:outline-none focus:border-ink-black ${
                      isRestocking
                        ? 'bg-bone text-muted-taupe border-ink-black/15 cursor-not-allowed'
                        : sizeError
                        ? 'bg-warm-white text-ink-black border-oxblood cursor-pointer'
                        : 'bg-warm-white text-ink-black border-ink-black/25 hover:border-ink-black cursor-pointer'
                    }`}
                  >
                    <option value="">
                      {isRestocking
                        ? 'Restocking soon'
                        : isMens
                        ? 'Select your size (EU 40 to EU 46)'
                        : 'Select your size (EU 34 to EU 44)'}
                    </option>
                    {product.sizes.map((sz) => {
                      const label = isMens ? sz.size : formatInternationalSizeLabel(sz.size);
                      const suffix = !sz.available
                        ? isRestocking
                          ? ' (Restocking soon)'
                          : ' (Sold out)'
                        : '';
                      return (
                        <option key={sz.size} value={sz.size} disabled={!sz.available}>
                          {label}
                          {suffix}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              {!isCouples && selectedSize && getSizeConversion(selectedSize) && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-warm-white border border-ink-black/12 text-xs text-ink-black/80 rounded-none">
                  <span>
                    {selectedSize} ({getSizeConversion(selectedSize)!.uk}, {getSizeConversion(selectedSize)!.us})
                  </span>
                  <span className="text-muted-taupe tabular-nums">
                    ~{getSizeConversion(selectedSize)!.cm}
                  </span>
                </div>
              )}
            </div>

            {/* Optional Charm / Personalisation */}
            {product.charm_option.supported && (
              <div className="p-4 bg-warm-white border border-cocoa/14 rounded-none space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="charm-active-checkbox" className="flex items-center gap-3 cursor-pointer select-none">
                    <input
                      id="charm-active-checkbox"
                      type="checkbox"
                      checked={charmActive}
                      onChange={(e) => setCharmActive(e.target.checked)}
                      className="w-4 h-4 accent-espresso rounded-none"
                    />
                    <div className="flex items-center gap-2 text-sm text-ink-black">
                      <Heart className="w-4 h-4 fill-oxblood text-oxblood" />
                      <span>Heart charm (+ Personalisation)</span>
                    </div>
                  </label>
                </div>

                {charmActive && product.charm_option.supportsEngraving && (
                  <div className="pt-3 border-t border-cocoa/14 space-y-2">
                    <div className="flex items-center justify-between text-xs text-muted-taupe">
                      <label htmlFor="engraved-name-input">Add initials or name</label>
                      <span id="charm-char-count" className="tabular-nums">
                        {engravedName.length}/{product.charm_option.maxEngravingLength || 10}
                      </span>
                    </div>
                    <input
                      id="engraved-name-input"
                      type="text"
                      aria-describedby="charm-char-count"
                      maxLength={product.charm_option.maxEngravingLength || 10}
                      value={engravedName}
                      onChange={(e) => setEngravedName(e.target.value)}
                      placeholder="e.g. AMINAT"
                      className="w-full px-4 py-2.5 bg-bone border border-cocoa/25 text-ink-black text-xs uppercase tracking-widest focus:outline-none focus:border-ink-black rounded-none"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Primary Sharp 0px Action Bar + Quiet Delivery Note + Advisor Action */}
            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={handleAddToBag}
                disabled={isRestocking || buttonState !== 'idle' || (Boolean(selectedSize) && !isSelectedSizeAvailable)}
                className={`w-full py-4 px-8 text-[11px] uppercase tracking-[0.22em] font-medium rounded-none transition-colors duration-[180ms] min-h-[50px] flex items-center justify-center gap-2 ${
                  isRestocking || (selectedSize && !isSelectedSizeAvailable)
                    ? 'bg-warm-white text-muted-taupe border border-cocoa/25 cursor-not-allowed'
                    : buttonState === 'success'
                    ? 'bg-cocoa text-[var(--noveq-ivory)] border border-cocoa cursor-pointer'
                    : 'bg-ink-black text-[var(--noveq-ivory)] hover:bg-espresso border border-ink-black cursor-pointer'
                }`}
              >
                {buttonState === 'loading' && (
                  <span className="inline-flex items-center gap-2.5">
                    <MaisonCharmLoader size="xs" tone="light" />
                    <span>Adding to Bag...</span>
                  </span>
                )}
                {buttonState === 'success' && (
                  <span className="inline-flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </span>
                )}
                {buttonState === 'idle' && (
                  <span>
                    {isRestocking
                      ? 'Restocking Soon'
                      : isCouples && (!herSize || !hisSize)
                      ? 'Select Both Sizes'
                      : !isCouples && !selectedSize
                      ? 'Select a Size'
                      : !isSelectedSizeAvailable
                      ? 'Size Unavailable'
                      : `Add to Bag ${formattedPrice}`}
                  </span>
                )}
              </button>

              {isRestocking ? (
                <div
                  id="restock-notify"
                  className="p-4 bg-warm-white border border-cocoa/14 rounded-none space-y-3"
                >
                  <p className="text-xs text-muted-taupe leading-relaxed">
                    Leave your email to hear the moment {product.name} returns from the workshop.
                  </p>
                  {restockStatus === 'success' ? (
                    <p className="text-xs font-medium text-espresso">{restockMessage}</p>
                  ) : (
                    <form onSubmit={handleRestockSubmit} className="flex gap-2">
                      <input
                        type="email"
                        required
                        value={restockEmail}
                        onChange={(e) => setRestockEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="flex-1 px-3.5 py-2.5 bg-bone border border-cocoa/25 rounded-none text-xs text-ink-black focus:outline-none focus:border-ink-black"
                      />
                      <button
                        type="submit"
                        disabled={restockStatus === 'submitting'}
                        className="px-5 py-2.5 bg-ink-black hover:bg-espresso text-[var(--noveq-ivory)] text-[10px] uppercase tracking-[0.18em] font-medium rounded-none cursor-pointer disabled:opacity-60"
                      >
                        {restockStatus === 'submitting' ? 'Saving...' : 'Notify Me'}
                      </button>
                    </form>
                  )}
                  {restockStatus === 'error' && restockMessage && (
                    <p className="text-xs text-oxblood">{restockMessage}</p>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-muted-taupe">
                  <Truck className="w-3.5 h-3.5 text-cocoa stroke-[1.5] shrink-0" aria-hidden="true" />
                  <span>7 business days delivery nationwide</span>
                </div>
              )}

              {/* VCA-Style Flat Tonal Client Advisor Bar */}
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('click_whatsapp', { placement: 'pdp_advisor_bar' })}
                className="w-full py-3.5 px-5 bg-warm-white hover:bg-bone border border-cocoa/14 text-xs text-ink-black/85 hover:text-ink-black rounded-none flex items-center justify-center gap-2.5 transition-colors duration-[180ms]"
              >
                <MessageCircle className="w-4 h-4 text-cocoa stroke-[1.5]" aria-hidden="true" />
                <span>Consult our Lagos Studio on WhatsApp</span>
              </a>
            </div>

            {/* Clean Unnumbered Maison Accordions */}
            <div className="border-t border-cocoa/14 divide-y divide-cocoa/14 pt-2">
              <div className="py-3">
                <button
                  type="button"
                  onClick={() => toggleAccordion(1)}
                  aria-expanded={openAccordion === 1}
                  className="w-full flex items-center justify-between text-[11px] uppercase tracking-[0.18em] font-medium text-ink-black py-1.5 text-left cursor-pointer"
                >
                  <span>Details</span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted-taupe stroke-[1.5] transition-transform duration-200 ${
                      openAccordion === 1 ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 1 && (
                  <div className="pt-2 pb-2 text-sm leading-relaxed text-muted-taupe space-y-2">
                    <p><strong className="text-ink-black font-medium">Material:</strong> {product.material}</p>
                    {product.dimensions_weight && (
                      <p><strong className="text-ink-black font-medium">Specifications:</strong> {product.dimensions_weight}</p>
                    )}
                    <p><strong className="text-ink-black font-medium">Design Note:</strong> {product.design_note}</p>
                  </div>
                )}
              </div>

              <div className="py-3">
                <button
                  type="button"
                  onClick={() => toggleAccordion(2)}
                  aria-expanded={openAccordion === 2}
                  className="w-full flex items-center justify-between text-[11px] uppercase tracking-[0.18em] font-medium text-ink-black py-1.5 text-left cursor-pointer"
                >
                  <span>Fit &amp; Sizing</span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted-taupe stroke-[1.5] transition-transform duration-200 ${
                      openAccordion === 2 ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 2 && (
                  <div className="pt-2 pb-2 text-sm leading-relaxed text-muted-taupe space-y-2.5">
                    <p>{product.fit_notes}</p>
                    <button
                      type="button"
                      onClick={() => setIsSizeGuideOpen(true)}
                      className="inline-flex items-center gap-1.5 text-xs text-ink-black border-b border-cocoa/40 pb-0.5 cursor-pointer"
                    >
                      <Ruler className="w-3.5 h-3.5 stroke-[1.5]" />
                      <span>View Size Guide &amp; Measurements</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="py-3">
                <button
                  type="button"
                  onClick={() => toggleAccordion(3)}
                  aria-expanded={openAccordion === 3}
                  className="w-full flex items-center justify-between text-[11px] uppercase tracking-[0.18em] font-medium text-ink-black py-1.5 text-left cursor-pointer"
                >
                  <span>Leather Care</span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted-taupe stroke-[1.5] transition-transform duration-200 ${
                      openAccordion === 3 ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 3 && (
                  <div className="pt-2 pb-2 text-xs leading-relaxed text-muted-taupe space-y-2">
                    <p>Wipe gently with a soft dry cloth after wear. Avoid standing water; if damp, blot and air-dry in shade.</p>
                    <Link href="/care" className="inline-block text-ink-black border-b border-cocoa/40 pb-0.5">
                      Read full Leather Care Guide
                    </Link>
                  </div>
                )}
              </div>

              <div className="py-3">
                <button
                  type="button"
                  onClick={() => toggleAccordion(4)}
                  aria-expanded={openAccordion === 4}
                  className="w-full flex items-center justify-between text-[11px] uppercase tracking-[0.18em] font-medium text-ink-black py-1.5 text-left cursor-pointer"
                >
                  <span>Shipping &amp; Exchanges</span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted-taupe stroke-[1.5] transition-transform duration-200 ${
                      openAccordion === 4 ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 4 && (
                  <div className="pt-2 pb-2 text-xs leading-relaxed text-muted-taupe space-y-2">
                    <p>Made to order in Lagos: 5 business days benchcraft plus 2 business days tracked courier delivery nationwide (7 business days total).</p>
                    <p>Unworn pairs with clean soles may be exchanged within 7 days subject to batch availability.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Social Proof Inline */}
            <div className="pt-2">
              <CustomerProofSection variant="inline-pdp" />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Add-to-Bag Bar (Sharp 0px) */}
      <div
        className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-bone/98 border-t border-cocoa/20 px-4 py-3 flex items-center justify-between gap-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
        role="region"
        aria-label="Mobile quick purchase bar"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="font-editorial text-base text-ink-black truncate">
              {product.name}
            </span>
            <span className="text-xs font-medium text-cocoa tabular-nums">
              {formattedPrice}
            </span>
          </div>
          <div className="text-[11px] text-muted-taupe flex items-center gap-2">
            <span>{selectedColour}</span>
            <span>·</span>
            <button
              type="button"
              onClick={() => {
                document.getElementById('size-selector-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => sizeSelectRef.current?.focus(), 250);
              }}
              className="text-ink-black underline underline-offset-2"
            >
              {selectedSize || 'Select Size'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddToBag}
          disabled={isRestocking || buttonState !== 'idle' || (Boolean(selectedSize) && !isSelectedSizeAvailable)}
          className={`py-3 px-5 text-[10px] uppercase tracking-[0.18em] font-medium rounded-none min-h-[44px] shrink-0 flex items-center justify-center gap-1.5 ${
            isRestocking || (selectedSize && !isSelectedSizeAvailable)
              ? 'bg-warm-white text-muted-taupe border border-cocoa/25 cursor-not-allowed'
              : 'bg-ink-black text-[var(--noveq-ivory)] hover:bg-espresso'
          }`}
        >
          {buttonState === 'loading' && <MaisonCharmLoader size="xs" tone="light" />}
          {buttonState === 'success' && <Check className="w-4 h-4" />}
          <span>
            {isRestocking
              ? 'Restocking'
              : buttonState === 'loading'
              ? 'Adding...'
              : buttonState === 'success'
              ? 'Added'
              : !selectedSize
              ? 'Select Size'
              : !isSelectedSizeAvailable
              ? 'Unavailable'
              : 'Add to Bag'}
          </span>
        </button>
      </div>

      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
        productSizes={product.sizes}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org/',
            '@type': 'Product',
            name: `NOVEQ ${product.name} (${selectedColour})`,
            sku: product.slug,
            image: validImages.map((img) =>
              img.src.startsWith('http') ? img.src : `https://www.noveq.com.ng${img.src}`
            ),
            description: `${product.description} Handcrafted in Lagos, Nigeria from soft natural leather.`,
            category: 'Apparel & Accessories > Shoes > Slip-ons & Slides',
            countryOfOrigin: 'NG',
            brand: {
              '@type': 'Brand',
              name: 'NOVEQ',
              url: 'https://www.noveq.com.ng',
            },
            offers: {
              '@type': 'Offer',
              url: `https://www.noveq.com.ng/shop/${product.slug}`,
              priceCurrency: product.currency,
              price: product.price,
              priceValidUntil: '2027-12-31',
              availability: isRestocking
                ? 'https://schema.org/OutOfStock'
                : product.stock <= 3
                ? 'https://schema.org/LimitedAvailability'
                : 'https://schema.org/InStock',
              itemCondition: 'https://schema.org/NewCondition',
              seller: {
                '@type': 'Organization',
                name: 'NOVEQ',
                url: 'https://www.noveq.com.ng',
              },
            },
          }),
        }}
      />
    </div>
  );
}
