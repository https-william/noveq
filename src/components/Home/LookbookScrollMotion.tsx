'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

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
 * Top 1.5px scroll progress hairline driven strictly via rAF + DOM transform
 * (zero React re-renders per scroll event, zero scroll hijacking).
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
 * Tier 3: Scroll-Driven Horizontal Showroom Shelf (Desktop lg: only).
 * Native vertical scroll smoothly pans sideways across Flats -> Platforms -> Men -> Couples.
 */
export function HorizontalShowroomShelf({ items }: { items: LookbookCategoryItem[] }) {
  const wrapperRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const track = trackRef.current;
    if (!wrapper || !track || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const update = () => {
      const rect = wrapper.getBoundingClientRect();
      const scrollable = Math.max(1, wrapper.offsetHeight - window.innerHeight);
      const rawProgress = Math.min(1, Math.max(0, -rect.top / scrollable));
      const maxShift = Math.max(0, track.scrollWidth - window.innerWidth + 112);

      track.style.transform = `translate3d(${-rawProgress * maxShift}px, 0, 0)`;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${rawProgress})`;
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
    <section
      ref={wrapperRef}
      aria-label="Horizontal showroom shelf"
      className="hidden lg:block relative h-[280vh] bg-bone border-b border-ink-black/10"
    >
      <div className="sticky top-0 h-[100dvh] pt-16 overflow-hidden flex flex-col justify-center">
        <div className="max-w-[1440px] w-full mx-auto px-14 pb-6 flex items-baseline justify-between gap-6">
          <h2 className="font-editorial text-4xl font-normal tracking-[-0.02em] text-ink-black">
            The collection
          </h2>
          <div className="flex items-center gap-4">
            <div className="w-40 h-[1.5px] bg-ink-black/15 overflow-hidden" aria-hidden="true">
              <div
                ref={progressRef}
                style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
                className="h-full w-full bg-ink-black"
              />
            </div>
            <span className="text-xs text-muted-taupe tabular-nums">Scroll to glide</span>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex items-stretch gap-8 pl-14 pr-14 will-change-transform"
        >
          {items.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="group shrink-0 w-[34vw] max-w-[460px] flex flex-col gap-4"
            >
              <div className="relative aspect-[4/5] max-h-[58vh] w-full bg-warm-white overflow-hidden">
                <Image
                  src={item.primaryImage}
                  alt={item.primaryAlt}
                  fill
                  unoptimized
                  sizes="34vw"
                  className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-ink-black/14 pb-2.5">
                <span className="font-editorial text-3xl text-ink-black leading-none">
                  {item.label}
                </span>
                <span className="text-xs text-muted-taupe">{item.sizes}</span>
              </div>
              <div className="flex items-center justify-end text-xs text-muted-taupe">
                <span className="inline-flex items-center gap-1 text-ink-black font-medium">
                  Explore <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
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
        // 0 when next card is at bottom edge, 1 when next card has arrived at top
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
