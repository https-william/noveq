'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export interface LookbookCategoryItem {
  key: string;
  label: string;
  price: string;
  sizes: string;
  summary: string;
  primaryImage: string;
  primaryAlt: string;
  secondaryImage: string;
  secondaryAlt: string;
  href: string;
}

/**
 * Top 1.5px scroll progress hairline driven strictly via rAF + DOM transform.
 */
export function ScrollProgressHairline() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${pct})`;
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[1.5px] z-[var(--z-toast)] pointer-events-none bg-transparent"
    >
      <div
        ref={barRef}
        style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
        className="h-full w-full bg-ink-black"
      />
    </div>
  );
}

/**
 * Desktop (lg:) Scroll-Driven Horizontal Showroom Shelf.
 * Exact measured travel, smooth rAF translation, clickable category jump links,
 * and zero overshoot past the final card.
 */
export function HorizontalShowroomShelf({ items }: { items: LookbookCategoryItem[] }) {
  const wrapperRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!wrapper || !viewport || !track || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const update = () => {
      const rect = wrapper.getBoundingClientRect();
      const scrollable = Math.max(1, wrapper.offsetHeight - window.innerHeight);
      const rawProgress = Math.min(1, Math.max(0, -rect.top / scrollable));
      const maxShift = Math.max(0, track.scrollWidth - viewport.clientWidth);

      track.style.transform = `translate3d(${-rawProgress * maxShift}px, 0, 0)`;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${Math.max(0.06, rawProgress)})`;
      }
      const nextIdx = Math.min(items.length - 1, Math.round(rawProgress * (items.length - 1)));
      setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [items.length]);

  const jumpToItem = (idx: number) => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const scrollable = Math.max(1, wrapper.offsetHeight - window.innerHeight);
    const ratio = items.length > 1 ? idx / (items.length - 1) : 0;
    const targetY = wrapper.offsetTop + scrollable * ratio;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  return (
    <section
      ref={wrapperRef}
      aria-label="Horizontal showroom shelf"
      className="hidden lg:block relative h-[260vh] bg-bone border-b border-ink-black/10"
    >
      <div className="sticky top-0 h-[100dvh] pt-16 overflow-hidden flex flex-col justify-center">
        <div className="max-w-[1440px] w-full mx-auto px-14 pb-6 flex items-end justify-between gap-6">
          <div className="space-y-3">
            <h2 className="font-editorial text-4xl font-normal tracking-[-0.02em] text-ink-black">
              The collection
            </h2>
            <div className="flex items-center gap-5" role="tablist" aria-label="Jump to category">
              {items.map((item, idx) => (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={activeIndex === idx}
                  onClick={() => jumpToItem(idx)}
                  className={`pb-1 text-xs font-medium border-b transition-colors cursor-pointer ${
                    activeIndex === idx
                      ? 'text-ink-black border-ink-black'
                      : 'text-muted-taupe border-transparent hover:text-ink-black'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 pb-1">
            <div className="w-40 h-[1.5px] bg-ink-black/15 overflow-hidden" aria-hidden="true">
              <div
                ref={progressRef}
                style={{ transform: 'scaleX(0.06)', transformOrigin: 'left center' }}
                className="h-full w-full bg-ink-black"
              />
            </div>
            <span className="text-xs text-muted-taupe tabular-nums">
              {activeIndex + 1} / {items.length}
            </span>
          </div>
        </div>

        <div ref={viewportRef} className="w-full overflow-hidden">
          <div
            ref={trackRef}
            className="flex items-stretch gap-8 pl-14 pr-14 will-change-transform w-max"
          >
            {items.map((item, idx) => {
              const isFocused = activeIndex === idx;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`group shrink-0 w-[33vw] max-w-[440px] flex flex-col gap-4 transition-opacity duration-300 ${
                    isFocused ? 'opacity-100' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="relative aspect-[4/5] max-h-[56vh] w-full bg-warm-white overflow-hidden">
                    <Image
                      src={item.primaryImage}
                      alt={item.primaryAlt}
                      fill
                      unoptimized
                      sizes="33vw"
                      className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-4 border-b border-ink-black/14 pb-2.5">
                    <span className="font-editorial text-3xl text-ink-black leading-none">
                      {item.label}
                    </span>
                    <span className="text-xs text-muted-taupe">{item.sizes}</span>
                  </div>
                  <div className="flex items-center justify-end text-xs">
                    <span className="inline-flex items-center gap-1 text-ink-black font-medium">
                      Explore <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Phone & Tablet (< lg) Flagship Horizontal Showroom Shelf.
 * Properly padded scroll-snap, overscroll-x-contain (no accidental back-navigation),
 * live 0->1 progress bar, slide counter, and tablet arrow buttons.
 */
export function MobileHorizontalShowroom({ items }: { items: LookbookCategoryItem[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || typeof window === 'undefined') return;
    let raf = 0;

    const update = () => {
      const max = Math.max(1, el.scrollWidth - el.clientWidth);
      const ratio = Math.min(1, Math.max(0, el.scrollLeft / max));
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${Math.max(0.08, ratio)})`;
      }
      const nextIdx = Math.min(items.length - 1, Math.round(ratio * (items.length - 1)));
      setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [items.length]);

  const scrollByCard = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.round(el.clientWidth * 0.72);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <section
      aria-label="The collection showroom"
      className="lg:hidden bg-bone border-b border-ink-black/10 py-12 sm:py-16 space-y-6"
    >
      <div className="px-5 sm:px-8 flex items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-editorial text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-ink-black">
            The collection
          </h2>
          <p className="text-xs text-muted-taupe tabular-nums">
            {activeIndex + 1} / {items.length}
          </p>
        </div>

        <div className="flex items-center gap-3 pb-1 shrink-0">
          <div className="w-20 sm:w-28 h-[1.5px] bg-ink-black/15 overflow-hidden" aria-hidden="true">
            <div
              ref={barRef}
              style={{ transform: 'scaleX(0.08)', transformOrigin: 'left center' }}
              className="h-full w-full bg-ink-black"
            />
          </div>

          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Previous category"
              className="w-8 h-8 border border-ink-black/15 flex items-center justify-center text-ink-black hover:border-ink-black cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[1.5]" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Next category"
              className="w-8 h-8 border border-ink-black/15 flex items-center justify-center text-ink-black hover:border-ink-black cursor-pointer transition-colors"
            >
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollerRef}
        style={{
          scrollbarWidth: 'none',
          overscrollBehaviorX: 'contain',
        }}
        className="flex items-stretch gap-4 sm:gap-6 px-5 sm:px-8 scroll-pl-5 sm:scroll-pl-8 scroll-pr-5 sm:scroll-pr-8 overflow-x-auto snap-x snap-mandatory touch-pan-x [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className="group snap-start shrink-0 w-[78vw] sm:w-[44vw] max-w-[380px] flex flex-col gap-3"
          >
            <div className="relative aspect-[4/5] w-full bg-warm-white overflow-hidden">
              <Image
                src={item.primaryImage}
                alt={item.primaryAlt}
                fill
                unoptimized
                sizes="(max-width: 640px) 78vw, 44vw"
                className="object-cover object-center"
              />
            </div>
            <div className="flex items-baseline justify-between gap-3 border-b border-ink-black/14 pb-2">
              <span className="font-editorial text-2xl sm:text-3xl text-ink-black leading-none">
                {item.label}
              </span>
              <span className="text-[11px] sm:text-xs text-muted-taupe truncate">{item.sizes}</span>
            </div>
            <div className="flex items-center justify-end text-xs">
              <span className="inline-flex items-center gap-1 text-ink-black font-medium">
                Explore <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/**
 * Tier 2: Sticky Magazine Card Stack (Desktop lg: only).
 * Each spread pins cleanly while the next glides up over it; receding cards gently scale down.
 */
export function StickyMagazineStack({ items }: { items: LookbookCategoryItem[] }) {
  const cardRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const update = () => {
      const cards = cardRefs.current;
      for (let i = 0; i < cards.length - 1; i++) {
        const card = cards[i];
        const nextCard = cards[i + 1];
        if (!card || !nextCard) continue;

        const nextRect = nextCard.getBoundingClientRect();
        const vh = window.innerHeight;
        const overlap = Math.min(1, Math.max(0, 1 - nextRect.top / vh));
        const scale = 1 - overlap * 0.055;
        const opacity = 1 - overlap * 0.32;
        card.style.transform = `scale(${scale})`;
        card.style.opacity = `${opacity}`;
      }
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="hidden lg:block relative bg-bone">
      {items.map((cat, index) => {
        const isFlipped = index % 2 === 1;
        return (
          <section
            key={cat.key}
            ref={(el) => {
              cardRefs.current[index] = el;
            }}
            style={{
              zIndex: index + 1,
              transformOrigin: 'top center',
            }}
            className="sticky top-16 bg-bone border-t border-ink-black/12 will-change-transform"
          >
            <div className="max-w-[1440px] mx-auto px-14 py-14 min-h-[calc(100dvh-4rem)] flex items-center">
              <div className="w-full grid grid-cols-12 gap-12 items-center">
                <div className={`col-span-7 ${isFlipped ? 'order-2' : 'order-1'}`}>
                  <Link
                    href={cat.href}
                    className="group block relative aspect-[4/5] max-h-[70vh] w-full bg-warm-white overflow-hidden"
                  >
                    <Image
                      src={cat.primaryImage}
                      alt={cat.primaryAlt}
                      fill
                      unoptimized
                      sizes="58vw"
                      className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-[1.025]"
                    />
                  </Link>
                </div>

                <div
                  className={`col-span-5 flex flex-col justify-between gap-8 ${
                    isFlipped ? 'order-1' : 'order-2'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="border-b border-ink-black/14 pb-3">
                      <h2 className="font-editorial text-5xl font-normal tracking-[-0.02em] text-ink-black leading-none">
                        {cat.label}
                      </h2>
                    </div>
                    <p className="text-base text-muted-taupe leading-relaxed max-w-[36ch] text-pretty">
                      {cat.summary}
                    </p>
                    <p className="text-xs text-ink-black/75 font-medium">
                      {cat.sizes}
                    </p>
                    <div className="pt-2">
                      <Link
                        href={cat.href}
                        className="press-tactile inline-flex items-center gap-2 text-sm font-medium text-ink-black border-b border-ink-black pb-1 hover:text-oxblood hover:border-oxblood transition-colors duration-[180ms] min-h-[40px]"
                      >
                        <span>Explore {cat.label}</span>
                        <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  <Link
                    href={cat.href}
                    className="group relative aspect-[4/3] w-full max-w-[300px] bg-warm-white overflow-hidden block"
                  >
                    <Image
                      src={cat.secondaryImage}
                      alt={cat.secondaryAlt}
                      fill
                      unoptimized
                      sizes="300px"
                      className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-[1.03]"
                    />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
