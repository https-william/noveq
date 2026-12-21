'use client';

import { useState, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, SlidersHorizontal } from 'lucide-react';
import { Product } from '@/types/commerce';
import { BlackFridayEditorialSection } from '@/components/BlackFriday/BlackFridayEditorialSection';
import {
  ScrollProgressHairline,
  HorizontalShowroomShelf,
  StickyMagazineStack,
} from '@/components/Home/LookbookScrollMotion';

interface HomeClientProps {
  initialProducts?: Product[];
}

const LOOKBOOK_CATEGORIES = [
  {
    key: 'flats',
    label: 'Flats',
    price: '₦22k',
    sizes: 'EU 34 to 44',
    summary: 'Soft Nigerian leather flats shaped for effortless everyday walking.',
    primaryImage: '/images/catalog/flats/flat-colourblock-green-cream.jpg',
    primaryAlt: 'NOVEQ colourblock leather flat slides',
    secondaryImage: '/images/catalog/flats/flat-brown-bow-sample.jpg',
    secondaryAlt: 'NOVEQ espresso bow thong flat slide',
    href: '/shop?category=flats',
  },
  {
    key: 'platforms',
    label: 'Platforms',
    price: '₦25k',
    sizes: 'EU 34 to 44',
    summary: 'Rich leather straps over a cushioned 30mm sole.',
    primaryImage: '/images/catalog/platforms/platform-espresso-thong.jpg',
    primaryAlt: 'NOVEQ dark espresso leather thong platform slides',
    secondaryImage: '/images/catalog/platforms/platform-cognac-wide-band.jpg',
    secondaryAlt: 'NOVEQ cognac wide-band platform slides',
    href: '/shop?category=platforms',
  },
  {
    key: 'men',
    label: 'Men',
    price: '₦27k',
    sizes: 'EU 40 to 46',
    summary: 'Structured leather and suede slides with wider proportions.',
    primaryImage: '/images/catalog/men/men-black-suede-h.jpg',
    primaryAlt: 'NOVEQ men black leather H-strap slides with ivory footbed',
    secondaryImage: '/images/catalog/men/men-black-grey-strap.jpg',
    secondaryAlt: 'NOVEQ men slate and black suede band slide',
    href: '/shop?category=men',
  },
  {
    key: 'couples',
    label: 'Couples',
    price: '₦45k',
    sizes: 'Her 34 to 44, His 40 to 46',
    summary: 'Two matched leather pairs together. Pick both sizes on the product page.',
    primaryImage: '/images/catalog/couples/hero-burgundy-staged.jpg',
    primaryAlt: 'NOVEQ burgundy leather couples set with matched women pair and men pair',
    secondaryImage: '/images/catalog/couples/couples-burgundy-h.jpg',
    secondaryAlt: 'NOVEQ burgundy couples set with all four matching slides',
    href: '/shop?category=couples',
  },
];

const HERO_SLIDES = [
  {
    key: 'women',
    label: 'Women',
    src: '/images/catalog/flats/flat-colourblock-green-cream.jpg',
    alt: 'NOVEQ colourblock women leather flat slides on seamless studio paper',
    ctaLabel: 'Shop flats',
    ctaHref: '/shop?category=flats',
  },
  {
    key: 'men',
    label: 'Men',
    src: '/images/catalog/men/men-black-suede-h.jpg',
    alt: 'NOVEQ black H-strap men leather slides with ivory cushioned footbeds',
    ctaLabel: "Shop men's",
    ctaHref: '/shop?category=men',
  },
  {
    key: 'couples',
    label: 'Couples',
    src: '/images/catalog/couples/hero-burgundy-staged.jpg',
    alt: 'NOVEQ staggered burgundy collection showing a matched women pair in foreground, matched men pair behind, and a quiet corner of the matte black box',
    ctaLabel: 'Shop couples',
    ctaHref: '/shop?category=couples',
  },
] as const;

const QUICK_SIZES: Record<string, string[]> = {
  flats: ['EU 36', 'EU 37', 'EU 38', 'EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'],
  platforms: ['EU 36', 'EU 37', 'EU 38', 'EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'],
  men: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45', 'EU 46'],
  couples: ['All sizes'],
};

function HomeClientInner({ initialProducts }: HomeClientProps) {
  const router = useRouter();
  const totalStyles = initialProducts?.length || 11;
  const [heroAudience, setHeroAudience] = useState<'women' | 'men' | 'couples'>('couples');
  const [heroPaused, setHeroPaused] = useState(false);
  const [quickPickOpen, setQuickPickOpen] = useState(false);
  const [pickCategory, setPickCategory] = useState<'flats' | 'platforms' | 'men' | 'couples'>('flats');
  const [pickSize, setPickSize] = useState<string>('');
  const activeHero = HERO_SLIDES.find((s) => s.key === heroAudience) || HERO_SLIDES[2];

  useEffect(() => {
    if (heroPaused || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const order: Array<'couples' | 'women' | 'men'> = ['couples', 'women', 'men'];
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setHeroAudience((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [heroPaused, heroAudience]);

  const handleQuickPick = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('category', pickCategory);
    if (pickSize && pickSize !== 'All sizes') {
      params.set('size', pickSize);
    }
    router.push(`/shop?${params.toString()}`);
  };

  return (
    <div className="bg-bone text-ink-black">
      <ScrollProgressHairline />

      {/* ── HERO: CALM SILK CROSS-FADE + LIVE PROGRESS UNDERLINE ── */}
      <section
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        onFocusCapture={() => setHeroPaused(true)}
        onBlurCapture={() => setHeroPaused(false)}
        className="relative min-h-[100svh] pt-16 flex flex-col justify-between bg-bone border-b border-ink-black/10 overflow-x-clip"
      >
        <div className="max-w-[1440px] w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Narrative Column */}
          <div className="lg:col-span-5 px-6 sm:px-10 lg:px-14 py-10 sm:py-16 flex flex-col justify-center gap-5">
            <h1 className="font-editorial text-5xl sm:text-6xl lg:text-[4.5rem] font-normal tracking-[-0.025em] leading-[1.02] text-ink-black text-balance">
              Crafted to move.
            </h1>
            <p className="text-base sm:text-lg text-muted-taupe leading-relaxed max-w-[34ch] text-pretty">
              Handcrafted Nigerian leather slippers for women, men, and couples.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href={activeHero.ctaHref}
                className="press-tactile inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-ink-black text-bone text-sm font-medium rounded-none hover:bg-espresso transition-colors duration-[180ms] min-h-[48px] whitespace-nowrap overflow-hidden"
              >
                <span key={activeHero.ctaLabel} className="inline-block transition-[opacity,transform] duration-300">
                  {activeHero.ctaLabel}
                </span>
                <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center py-2 text-sm font-medium text-ink-black border-b border-ink-black/45 hover:border-ink-black transition-colors duration-[180ms] min-h-[44px] whitespace-nowrap"
              >
                All styles
              </Link>
            </div>

            {/* Quiet 3-option underline switcher with live progress hairline */}
            <div
              role="tablist"
              aria-label="Preview collection line"
              className="flex items-center gap-6 pt-3"
            >
              {HERO_SLIDES.map((slide) => {
                const isActive = slide.key === heroAudience;
                return (
                  <button
                    key={slide.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setHeroAudience(slide.key)}
                    className="relative pb-2 text-sm transition-colors duration-[180ms] cursor-pointer min-h-[36px] text-left"
                  >
                    <span className={isActive ? 'text-ink-black font-medium' : 'text-muted-taupe hover:text-ink-black'}>
                      {slide.label}
                    </span>
                    <span className="absolute bottom-0 inset-x-0 h-[1.5px] bg-ink-black/15" aria-hidden="true">
                      {isActive && (
                        <span
                          key={`${slide.key}-${heroPaused ? 'paused' : 'play'}`}
                          className={`block h-full w-full bg-ink-black ${heroPaused ? '' : 'hero-tab-progress'}`}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Full-Bleed Calm Silk Cross-Fade Studio Hero */}
          <div className="lg:col-span-7 relative min-h-[380px] sm:min-h-[480px] lg:min-h-0 bg-bone overflow-hidden">
            {HERO_SLIDES.map((slide) => {
              const isActive = slide.key === heroAudience;
              return (
                <div
                  key={slide.key}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 transition-opacity duration-[750ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
                    isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  <Image
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    priority={slide.key === 'couples'}
                    quality={90}
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className={`object-cover object-center transition-transform duration-[950ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
                      isActive ? 'scale-100' : 'scale-[1.025]'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── MOBILE COMPACT 2×2 CATEGORY INDEX (Stops endless image scrolling!) ── */}
      <section className="lg:hidden bg-bone border-b border-ink-black/10 px-4 py-10 space-y-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-editorial text-2xl font-normal text-ink-black">
            Shop by category
          </h2>
          <Link href="/shop" className="text-xs font-medium text-muted-taupe border-b border-ink-black/25 pb-0.5">
            All {totalStyles} styles
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          {LOOKBOOK_CATEGORIES.map((cat) => (
            <Link
              key={cat.key}
              href={cat.href}
              className="group block space-y-2"
            >
              <div className="relative aspect-[4/5] w-full bg-warm-white overflow-hidden">
                <Image
                  src={cat.primaryImage}
                  alt={cat.primaryAlt}
                  fill
                  unoptimized
                  sizes="50vw"
                  className="object-cover object-center"
                />
              </div>
              <div className="flex items-baseline justify-between gap-2 px-0.5">
                <span className="font-editorial text-xl text-ink-black leading-none">
                  {cat.label}
                </span>
                <span className="text-[11px] text-muted-taupe">
                  {cat.sizes}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── TIER 3: SCROLL-DRIVEN HORIZONTAL SHOWROOM SHELF (Desktop lg:) ── */}
      <HorizontalShowroomShelf items={LOOKBOOK_CATEGORIES} />

      {/* ── TIER 2: STICKY MAGAZINE CARD STACK (Desktop lg:) ── */}
      <StickyMagazineStack items={LOOKBOOK_CATEGORIES} />

      {/* ── QUIET CLOSING BAND (Focused on craft & delivery, not cardboard boxes) ── */}
      <section className="relative z-10 bg-ink-black text-bone">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-14 sm:py-20 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-editorial text-3xl sm:text-4xl font-normal tracking-[-0.02em] leading-[1.12] text-bone text-balance">
              Made in Lagos. Delivered nationwide in 7 business days.
            </h2>
            <p className="text-sm text-muted-taupe-on-dark leading-relaxed">
              Women, men, and matching couples sets cut from soft natural leather.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 shrink-0">
            <Link
              href="/shop"
              className="press-tactile inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-bone text-ink-black text-sm font-medium rounded-none hover:bg-warm-white transition-colors duration-[180ms] min-h-[48px] whitespace-nowrap"
            >
              <span>Shop all {totalStyles} styles</span>
              <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            </Link>
            <Link
              href="/story"
              className="inline-flex items-center py-2 text-sm text-bone/90 border-b border-bone/45 hover:border-bone transition-colors min-h-[44px] whitespace-nowrap"
            >
              Our story
            </Link>
          </div>
        </div>
      </section>

      {/* ── SEASONAL NOTE (renders only when scheduled) ── */}
      <BlackFridayEditorialSection />

      {/* ── PLAIN-ENGLISH FAQ ── */}
      <section className="relative z-10 bg-bone border-t border-ink-black/10">
        <div className="max-w-5xl mx-auto px-6 sm:px-10 py-14 sm:py-20 space-y-8">
          <h2 className="font-editorial text-2xl sm:text-4xl font-normal tracking-[-0.015em] text-ink-black leading-[1.15]">
            Common questions
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-7 border-t border-ink-black/12 pt-8">
            <div className="space-y-1.5">
              <h3 className="font-editorial text-xl text-ink-black font-normal">
                What styles do you make?
              </h3>
              <p className="text-sm text-muted-taupe leading-relaxed">
                Flat Slippers, Platform Slides, Men&apos;s Slides, and matched Couples Sets, handcrafted from soft Nigerian leather.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-editorial text-xl text-ink-black font-normal">
                How does Couples sizing work?
              </h3>
              <p className="text-sm text-muted-taupe leading-relaxed">
                Every Couples Set includes two pairs. Pick both Her size (EU 34 to 44) and His size (EU 40 to 46) right on the product page.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-editorial text-xl text-ink-black font-normal">
                Where are they made?
              </h3>
              <p className="text-sm text-muted-taupe leading-relaxed">
                Cut, stitched, and finished by hand in Lagos, Nigeria using soft natural leather.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-editorial text-xl text-ink-black font-normal">
                How fast is delivery?
              </h3>
              <p className="text-sm text-muted-taupe leading-relaxed">
                5 business days of workshop craft plus 2 business days tracked courier delivery nationwide (7 business days total).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQPage JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'What categories and prices does NOVEQ offer?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Flat Slippers are ₦22,000, Platform Slides are ₦25,000, Men’s Slides are ₦27,000, and matching Couples Sets are ₦45,000.',
                },
              },
              {
                '@type': 'Question',
                name: 'How does Couples sizing work?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Every Couples Set includes two pairs. Pick both Her size (EU 34 to 44) and His size (EU 40 to 46) on the product page.',
                },
              },
              {
                '@type': 'Question',
                name: 'Where are NOVEQ shoes handcrafted?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Every pair is handcrafted in Lagos, Nigeria with soft natural leather and our stitched uppercase NOVEQ woven heel label.',
                },
              },
            ],
          }),
        }}
      />

      {/* ── WHISPER-QUIET FLOATING SIZE PICKER (Zero full-width black bar) ── */}
      <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-[var(--z-dropdown)] pb-[env(safe-area-inset-bottom)]">
        {!quickPickOpen ? (
          <button
            type="button"
            onClick={() => setQuickPickOpen(true)}
            aria-expanded="false"
            aria-label="Open quick size finder"
            className="press-tactile inline-flex items-center gap-2 px-4 py-2.5 bg-warm-white/92 backdrop-blur-md text-ink-black border border-ink-black/14 shadow-[0_8px_28px_rgba(17,17,16,0.08)] rounded-full text-xs font-medium hover:border-ink-black/30 transition-[border-color,background-color,transform] duration-[160ms] cursor-pointer min-h-[40px]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
            <span>Quick pick</span>
          </button>
        ) : (
          <form
            onSubmit={handleQuickPick}
            aria-label="Quick filter by category and size"
            className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-2 pl-3 bg-warm-white/95 backdrop-blur-md text-ink-black border border-ink-black/16 shadow-[0_12px_36px_rgba(17,17,16,0.12)] rounded-2xl max-w-[calc(100vw-2.5rem)]"
          >
            <label htmlFor="quick-pick-category" className="sr-only">
              Choose category
            </label>
            <select
              id="quick-pick-category"
              value={pickCategory}
              onChange={(e) => {
                const next = e.target.value as 'flats' | 'platforms' | 'men' | 'couples';
                setPickCategory(next);
                setPickSize('');
              }}
              className="min-h-[38px] px-2.5 bg-bone text-ink-black border border-ink-black/14 rounded-lg text-xs whitespace-nowrap focus:outline-none focus:border-ink-black cursor-pointer"
            >
              <option value="flats">Flats</option>
              <option value="platforms">Platforms</option>
              <option value="men">Men</option>
              <option value="couples">Couples</option>
            </select>

            <label htmlFor="quick-pick-size" className="sr-only">
              Choose size
            </label>
            <select
              id="quick-pick-size"
              value={pickSize}
              onChange={(e) => setPickSize(e.target.value)}
              className="min-h-[38px] px-2.5 bg-bone text-ink-black border border-ink-black/14 rounded-lg text-xs whitespace-nowrap focus:outline-none focus:border-ink-black cursor-pointer"
            >
              <option value="">Any size</option>
              {(QUICK_SIZES[pickCategory] || []).map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="press-tactile px-4 min-h-[38px] bg-ink-black text-bone text-xs font-medium rounded-lg hover:bg-espresso transition-colors cursor-pointer whitespace-nowrap"
            >
              Show
            </button>

            <button
              type="button"
              onClick={() => setQuickPickOpen(false)}
              aria-label="Close quick picker"
              className="min-h-[38px] min-w-[32px] inline-flex items-center justify-center text-muted-taupe hover:text-ink-black text-base leading-none cursor-pointer"
            >
              ×
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function HomeClient({ initialProducts }: HomeClientProps = {}) {
  return (
    <Suspense fallback={<div className="min-h-[100svh] bg-bone" />}>
      <HomeClientInner initialProducts={initialProducts} />
    </Suspense>
  );
}
