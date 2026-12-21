'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Play } from 'lucide-react';
import InstagramIcon from '@/components/icons/InstagramIcon';
import { InstagramLink } from '@/components/Analytics/InstagramLink';
import { SITE_SETTINGS } from '@/config/siteSettings';

interface InstagramReelItem {
  id: string;
  permalink: string;
  label: string;
  caption: string;
  previewImage: string;
  previewAlt: string;
  productHref?: string;
  productCta?: string;
}

const CURATED_REELS: InstagramReelItem[] = [
  {
    id: 'DeguzSTIfNc',
    permalink: 'https://www.instagram.com/reel/DeguzSTIfNc/',
    label: 'The Weave · Army Green',
    caption: 'Braided soft leather seen up close and in movement.',
    previewImage: '/images/products/the-weave-army-green.jpg',
    previewAlt: 'NOVEQ The Weave Slide Pam in Army Green Reel preview',
    productHref: '/shop/the-weave-slide-pam',
    productCta: 'Shop The Weave',
  },
  {
    id: 'Dee8L1bID3i',
    permalink: 'https://www.instagram.com/reel/Dee8L1bID3i/',
    label: 'Drop 001 · In Movement',
    caption: 'Everyday ease from Lagos. Soft Nigerian leather shaped to move.',
    previewImage: '/images/products/the-weave-black.jpg',
    previewAlt: 'NOVEQ Drop 001 leather pam movement Reel preview',
  },
  {
    id: 'DebcvY2O-v7',
    permalink: 'https://www.instagram.com/reel/DebcvY2O-v7/',
    label: 'Lagos Studio · Craft',
    caption: 'Behind our small-batch Drop 001 leather pams shaped in Lagos.',
    previewImage: '/images/brand/real-unboxing-burgundy.jpg',
    previewAlt: 'NOVEQ real matte black box, woven footbed label, and burgundy leather slide',
  },
];

interface InstagramStripProps {
  className?: string;
  showHeading?: boolean;
}

export function InstagramStrip({
  className = '',
  showHeading = true,
}: InstagramStripProps) {
  const instagramUrl = SITE_SETTINGS.socialProof.instagramUrl;
  const handle = SITE_SETTINGS.socialProof.instagramHandle;

  return (
    <div className={`space-y-10 ${className}`}>
      {showHeading && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-cocoa/14">
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-[0.24em] text-cocoa font-medium block">
              Studio Reels
            </span>
            <h3 className="font-editorial text-2xl sm:text-4xl font-normal tracking-[-0.015em] text-ink-black">
              On the Bench &amp; In Movement
            </h3>
          </div>

          <InstagramLink
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            placement="instagram_strip_heading"
            className="inline-flex items-center gap-2 pb-1 text-[11px] uppercase tracking-[0.22em] font-medium text-ink-black/85 hover:text-ink-black border-b border-cocoa/40 hover:border-ink-black transition-[color,border-color] duration-[180ms]"
            aria-label={`Follow ${handle} on Instagram (opens in new tab)`}
          >
            <InstagramIcon className="w-3.5 h-3.5" />
            <span>Follow {handle}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </InstagramLink>
        </div>
      )}

      {/* 3-Column Sharp 0px Editorial Reel Plates (zero blocking third-party iframes) */}
      <div className="grid grid-cols-1 md:grid-cols-3 md:divide-x md:divide-cocoa/14">
        {CURATED_REELS.map((reel, idx) => (
          <div
            key={reel.id}
            className={`min-w-0 flex flex-col py-6 md:py-0 border-b md:border-b-0 border-cocoa/14 last:border-b-0 ${
              idx === 0 ? 'md:pr-8' : idx === 1 ? 'md:px-8' : 'md:pl-8'
            }`}
          >
            <a
              href={reel.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-[4/5] w-full bg-warm-white overflow-hidden block rounded-none focus-dark"
            >
              <Image
                src={reel.previewImage}
                alt={reel.previewAlt}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-ink-black/62 via-ink-black/15 to-transparent"
              />
              <div className="absolute inset-0 flex flex-col justify-between p-5 text-[var(--noveq-ivory)]">
                <div className="flex justify-end">
                  <span className="w-9 h-9 border border-[var(--noveq-ivory)]/50 bg-ink-black/35 flex items-center justify-center rounded-none transition-colors duration-[180ms] group-hover:bg-[var(--noveq-ivory)] group-hover:text-ink-black">
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" aria-hidden="true" />
                  </span>
                </div>
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[var(--noveq-ivory)]/80 block">
                    Watch Reel
                  </span>
                  <p className="font-editorial text-xl font-normal leading-snug">
                    {reel.label}
                  </p>
                  <p className="text-xs text-[var(--noveq-ivory)]/80 leading-relaxed max-w-[30ch]">
                    {reel.caption}
                  </p>
                </div>
              </div>
            </a>

            <div className="pt-4 flex items-center justify-between text-[11px] uppercase tracking-[0.18em]">
              <span className="text-muted-taupe">{handle}</span>
              {reel.productHref && reel.productCta ? (
                <Link
                  href={reel.productHref}
                  className="text-ink-black border-b border-cocoa/40 hover:border-ink-black pb-0.5 transition-colors"
                >
                  {reel.productCta}
                </Link>
              ) : (
                <a
                  href={reel.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink-black/80 hover:text-ink-black border-b border-cocoa/35 pb-0.5 transition-colors"
                >
                  Instagram
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
