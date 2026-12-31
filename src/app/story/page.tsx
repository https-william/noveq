import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ScrollReveal } from '@/components/Editorial/ScrollReveal';

export const metadata: Metadata = {
  title: 'Our Story - Design Philosophy & Craft',
  description:
    'Why NOVEQ exists: handcrafted Nigerian leather slippers for women, men, and couples, made side-by-side with Lagos shoemakers.',
  alternates: {
    canonical: '/story',
  },
  openGraph: {
    title: 'Our Story | NOVEQ Handcrafted Leather Footwear',
    description:
      'Why NOVEQ exists: handcrafted Nigerian leather slippers for women, men, and couples, made in Lagos.',
    url: '/story',
    siteName: 'NOVEQ',
    type: 'website',
    images: [
      {
        url: '/images/catalog/couples/hero-burgundy-staged.jpg',
        width: 1200,
        height: 1500,
        alt: 'NOVEQ handcrafted leather slippers for women, men, and couples',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Our Story | NOVEQ Handcrafted Leather Footwear',
    description:
      'Handcrafted Nigerian leather slippers for women, men, and couples, made in Lagos.',
    images: ['/images/catalog/couples/hero-burgundy-staged.jpg'],
  },
};

const LINEUP_ROWS = [
  { name: 'Flat Slippers', sizes: 'EU 34 to 44', price: '₦22,000', href: '/shop?category=flats' },
  { name: 'Platform Slides', sizes: 'EU 34 to 44', price: '₦25,000', href: '/shop?category=platforms' },
  { name: "Men's Slides", sizes: 'EU 40 to 46', price: '₦27,000', href: '/shop?category=men' },
  { name: 'Couples Sets (2 pairs)', sizes: 'Her 34 to 44, His 40 to 46', price: '₦45,000', href: '/shop?category=couples' },
];

export default function StoryPage() {
  return (
    <div className="bg-bone text-ink-black">
      {/* ── OPENING MANIFESTO (No eyebrow, full presence) ── */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-12 sm:pt-16 lg:pt-20 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-7 space-y-5">
            <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[4.25rem] font-normal tracking-[-0.025em] text-ink-black leading-[1.04] text-balance">
              Same purpose. A new perspective.
            </h1>
            <p className="text-base sm:text-lg text-muted-taupe leading-relaxed max-w-[46ch] text-pretty">
              NOVEQ started with a simple belief: everyday leather slippers should feel calm, well-made, and built for everyone who wears them.
            </p>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <p className="text-xs text-muted-taupe">
              Handcrafted in Lagos, Nigeria
            </p>
          </div>
        </div>

        {/* Full-Width Staged Studio Hero Plate */}
        <div className="mt-10 sm:mt-14 relative aspect-[16/10] sm:aspect-[21/9] w-full bg-warm-white overflow-hidden">
          <Image
            src="/images/catalog/couples/hero-burgundy-staged.jpg"
            alt="NOVEQ burgundy leather collection arranged with matched women and men pairs"
            fill
            priority
            unoptimized
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
      </section>

      {/* ── CHAPTER 1: NARROW READING MEASURE + STUDIO TRIPTYCH (Breaks zigzag) ── */}
      <ScrollReveal>
        <section className="border-t border-ink-black/10 py-16 sm:py-24">
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 space-y-12 sm:space-y-16">
            <div className="max-w-[60ch] space-y-5">
              <h2 className="font-editorial text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-ink-black leading-[1.12] text-balance">
                Why start with the leather slipper?
              </h2>
              <p className="text-base text-muted-taupe leading-[1.72] text-pretty">
                Across Nigeria and West Africa, the leather slip-on is worn every single day by women and men alike, from morning errands to relaxed evenings. Yet the choices too often felt split between throwaway synthetic slides and loud footwear weighed down by heavy metal.
              </p>
              <p className="text-base text-muted-taupe leading-[1.72] text-pretty">
                We pared the silhouette back to clean straps, soft natural grain, and cushioned soles that soften gently to your foot after just a few wears.
              </p>
            </div>

            {/* 3-Image Studio Triptych (Women, Men, Platforms) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              <Link href="/shop?category=flats" className="group block space-y-2.5">
                <div className="relative aspect-[4/5] w-full bg-warm-white overflow-hidden">
                  <Image
                    src="/images/catalog/flats/flat-colourblock-green-cream.jpg"
                    alt="NOVEQ colourblock leather flat slide"
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-[1.03]"
                  />
                </div>
                <span className="font-editorial text-xl text-ink-black block">Flats</span>
              </Link>

              <Link href="/shop?category=men" className="group block space-y-2.5">
                <div className="relative aspect-[4/5] w-full bg-warm-white overflow-hidden">
                  <Image
                    src="/images/catalog/men/men-black-suede-h.jpg"
                    alt="NOVEQ black H-strap men leather slide with ivory footbed"
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-[1.03]"
                  />
                </div>
                <span className="font-editorial text-xl text-ink-black block">Men</span>
              </Link>

              <Link href="/shop?category=platforms" className="group block space-y-2.5">
                <div className="relative aspect-[4/5] w-full bg-warm-white overflow-hidden">
                  <Image
                    src="/images/catalog/platforms/platform-espresso-corduroy-editorial.jpg"
                    alt="Editorial portrait wearing NOVEQ espresso leather thong platform slides"
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover object-bottom transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-[1.03]"
                  />
                </div>
                <span className="font-editorial text-xl text-ink-black block">Platforms</span>
              </Link>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ── CHAPTER 2: ASYMMETRIC PULL QUOTE + LAGOS WORKSHOP ── */}
      <ScrollReveal>
        <section className="border-t border-ink-black/10 py-16 sm:py-24">
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
              <blockquote className="font-editorial italic text-3xl sm:text-4xl font-normal text-ink-black leading-[1.18] text-balance">
                &ldquo;Nothing loud. Only line, balance, and soft natural grain.&rdquo;
              </blockquote>
              <p className="text-base text-muted-taupe leading-[1.7] max-w-[42ch] text-pretty">
                Every pair is shaped side-by-side with experienced shoemakers in Lagos. We skip hurried factory glue-lines so every strap edge, sole contour, and stitched woven heel label gets real hands-on attention.
              </p>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="relative aspect-[4/3] w-full bg-warm-white overflow-hidden">
                <Image
                  src="/images/editorial/artisan-workshop.jpg"
                  alt="Nigerian shoemaker hand-stitching a NOVEQ leather strap at the Lagos workbench"
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover object-center"
                />
              </div>
              <p className="text-xs text-muted-taupe">
                At the bench in Lagos: hand-cut straps, careful stitching, and smooth edge finishing.
              </p>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ── CHAPTER 3: CLEAN COLLECTION LEDGER (Transparent Pricing & Sizing) ── */}
      <ScrollReveal>
        <section className="border-t border-ink-black/10 py-16 sm:py-24">
          <div className="max-w-4xl mx-auto px-6 sm:px-10 space-y-8">
            <div className="space-y-2">
              <h2 className="font-editorial text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-ink-black">
                The lineup
              </h2>
              <p className="text-sm text-muted-taupe">
                Made to order in 5 business days plus 2 business days tracked courier delivery nationwide.
              </p>
            </div>

            <div className="divide-y divide-ink-black/12 border-t border-b border-ink-black/12">
              {LINEUP_ROWS.map((row) => (
                <Link
                  key={row.href}
                  href={row.href}
                  className="group py-5 flex items-center justify-between gap-4 hover:opacity-75 transition-opacity"
                >
                  <div className="space-y-0.5 min-w-0">
                    <span className="font-editorial text-2xl text-ink-black block leading-tight">
                      {row.name}
                    </span>
                    <span className="text-xs text-muted-taupe block">{row.sizes}</span>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="font-mono text-sm font-medium text-ink-black tabular-nums">
                      {row.price}
                    </span>
                    <ArrowRight
                      className="w-4 h-4 text-ink-black stroke-[1.5] transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ── CLOSING MATTE-BLACK BAND ── */}
      <section className="bg-ink-black text-bone">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-16 sm:py-24 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-editorial text-3xl sm:text-5xl font-normal tracking-[-0.02em] leading-[1.08] text-bone text-balance">
              Made in Lagos. Ready to wear.
            </h2>
            <p className="text-sm text-muted-taupe-on-dark leading-relaxed">
              Every pair carries our stitched black woven NOVEQ heel label.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 shrink-0">
            <Link
              href="/shop"
              className="press-tactile inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-bone text-ink-black text-sm font-medium rounded-none hover:bg-warm-white transition-colors duration-[180ms] min-h-[48px] whitespace-nowrap"
            >
              <span>Shop collection</span>
              <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            </Link>
            <Link
              href="/journal"
              className="inline-flex items-center py-2 text-sm text-bone/90 border-b border-bone/45 hover:border-bone transition-colors min-h-[44px] whitespace-nowrap"
            >
              Read journal
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
