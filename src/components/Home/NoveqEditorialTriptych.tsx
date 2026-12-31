'use client';

import Image from 'next/image';
import Link from 'next/link';

/**
 * Pure-code 3-panel vertical editorial strip (zero play button, zero AI quota).
 * Mirrors the classic 3-beat footwear reel cadence:
 *   1. On-foot movement
 *   2. Matte-black NOVEQ presentation box
 *   3. Sculptural silhouette study
 */
export function NoveqEditorialTriptych() {
  const panels = [
    {
      href: '/shop?category=couples',
      src: '/images/catalog/couples/hero-couples-steps-editorial.jpg',
      alt: 'Nigerian couple seated on warm sunlit concrete steps wearing matching NOVEQ burgundy leather slides',
      label: 'Matched for two',
      positionClass: 'object-center',
    },
    {
      href: '/story',
      src: '/images/catalog/box/noveq-box-ochre-ledge.jpg',
      alt: 'Closed matte-black NOVEQ rigid presentation box in afternoon sunlight',
      label: 'Boxed by hand in Lagos',
      positionClass: 'object-center',
    },
    {
      href: '/shop/the-bow-thong-flat',
      src: '/images/catalog/flats/bow-thong-suede-chair.jpg',
      alt: 'NOVEQ dark espresso leather knotted-bow thong flat sandals on a brown suede chair',
      label: 'Sculpted to last',
      positionClass: 'object-center',
    },
  ];

  return (
    <section
      aria-label="NOVEQ editorial strip"
      className="relative z-10 bg-bone border-t border-ink-black/10"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-14 sm:py-20 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h2 className="font-editorial text-2xl sm:text-3xl font-normal tracking-[-0.015em] text-ink-black">
            In the frame
          </h2>
          <Link
            href="/shop"
            className="text-xs text-muted-taupe hover:text-ink-black border-b border-ink-black/25 hover:border-ink-black pb-0.5 transition-colors self-start sm:self-auto"
          >
            Browse all styles
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-ink-black/12 overflow-hidden">
          {panels.map((panel, idx) => (
            <Link
              key={panel.label}
              href={panel.href}
              className={`group relative block aspect-[4/3] md:aspect-[4/5] w-full bg-warm-white overflow-hidden ${
                idx < 2 ? 'border-b md:border-b-0 md:border-r border-ink-black/12' : ''
              }`}
            >
              <Image
                src={panel.src}
                alt={panel.alt}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 33vw"
                className={`object-cover ${panel.positionClass} transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-[1.03]`}
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-ink-black/55 via-ink-black/20 to-transparent">
                <span className="text-xs font-medium text-bone tracking-wide">
                  {panel.label}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
