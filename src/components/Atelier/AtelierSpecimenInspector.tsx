'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface CraftChapter {
  id: string;
  tabLabel: string;
  provenance: string;
  title: string;
  headline: string;
  description: string;
  details: string[];
  imageSrc: string;
  imageAlt: string;
  imageBg: string;
  imageClass: string;
}

const CHAPTERS: CraftChapter[] = [
  {
    id: 'leather',
    tabLabel: 'The Leather',
    provenance: 'Selected Local Leather',
    title: 'Soft, Natural Nigerian Leather',
    headline: 'Thick enough to hold a clean line, supple enough to feel gentle from your first wear.',
    description:
      'We choose breathable natural leather finished with plant oils instead of glossy plastic coatings. It shapes itself softly to your foot across your first two or three outings.',
    details: [
      'Breathable natural grain with a quiet satin finish',
      'Conditioned by hand so straps stay soft over bare skin',
      'Deepens gradually in character with regular wear',
    ],
    imageSrc: '/images/products/the-weave-burgundy.jpg',
    imageAlt: 'Macro view of NOVEQ deep burgundy woven Nigerian leather grain in natural Lagos sunlight',
    imageBg: 'bg-[#DFD7C8]',
    imageClass: 'object-cover object-center',
  },
  {
    id: 'benchcraft',
    tabLabel: 'The Finish',
    provenance: 'Lagos Workbench',
    title: 'Hand-Shaped Straps & Sealed Edges',
    headline: 'Every border is trimmed cleanly and smoothed by hand so nothing rubs or pinches.',
    description:
      'Each pair is assembled side-by-side with experienced shoemakers in Lagos. Straps and sole rims are sealed with warm natural wax to handle humid coastal streets and daily movement.',
    details: [
      'Hand-cut straps aligned carefully before stitching',
      'Smoothly rounded edges finished with natural wax',
      'Inspected pair by pair at the workbench prior to dispatch',
    ],
    imageSrc: '/images/editorial/artisan-workshop.jpg',
    imageAlt: 'Artisan hands stitching a NOVEQ leather strap at the Lagos workbench',
    imageBg: 'bg-[#1D1612]',
    imageClass: 'object-cover object-center',
  },
  {
    id: 'comfort',
    tabLabel: 'The Footbed',
    provenance: 'Everyday Balance',
    title: 'Cushioned Arch Support',
    headline: 'Subtle layered cushioning beneath the leather lining eases long days on hard ground.',
    description:
      'Flat slides often tire the heel within an hour on tile or asphalt. We tuck quiet padded support beneath a smooth stitched footbed perimeter with a steady, low-profile heel.',
    details: [
      'Soft padded lift hidden beneath the leather insole',
      'Stitched perimeter lip framing the heel comfortably',
      'Flexible non-slip base built for confident walking',
    ],
    imageSrc: '/images/products/the-bow-espresso.jpg',
    imageAlt: 'Overhead view of NOVEQ stitched cushioned square-toe footbed in espresso leather',
    imageBg: 'bg-bone',
    imageClass: 'object-contain p-8 mix-blend-multiply brightness-[1.04]',
  },
  {
    id: 'packaging',
    tabLabel: 'The Presentation',
    provenance: 'Real Studio Unboxing',
    title: 'Matte Black Box, Tissue & Woven Label',
    headline: 'Delivered with the same quiet care that went into making the pair.',
    description:
      'Every finished pair carries our stitched black woven uppercase NOVEQ heel label and ships inside our rigid matte black box printed with @noveqthebrand and noveq.com.ng on the side.',
    details: [
      'Stitched black woven uppercase NOVEQ label inside every heel',
      'Rigid matte black box with @noveqthebrand and noveq.com.ng on the shorter side',
      'Wrapped cleanly in repeating monogram tissue paper',
    ],
    imageSrc: '/images/catalog/box/noveq-box-hero.jpg',
    imageAlt: 'NOVEQ matte black rigid box with IG and TikTok handle @noveqthebrand and noveq.com.ng printed on the shorter side',
    imageBg: 'bg-[#141210]',
    imageClass: 'object-cover object-center',
  },
];

export function AtelierSpecimenInspector() {
  const [activeId, setActiveId] = useState<string>(CHAPTERS[0].id);
  const activeChapter = CHAPTERS.find((c) => c.id === activeId) || CHAPTERS[0];

  return (
    <section
      aria-label="Workshop Materials and Craft"
      className="scroll-mt-16 bg-warm-white border-b border-cocoa/14"
    >
      {/* Header + Minimal Hairline Tab Strip */}
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-16 sm:pt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8">
          <div className="space-y-2 max-w-xl">
            <span className="text-[10px] uppercase tracking-[0.24em] text-cocoa font-medium block">
              Inside Drop 001
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-[2.6rem] font-normal tracking-[-0.015em] leading-[1.12] text-ink-black text-balance">
              How Each Pair Is Made
            </h2>
          </div>

          <p className="text-sm text-muted-taupe max-w-sm leading-relaxed text-pretty">
            Four tangible details shaped and checked by hand at our Lagos workbench.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Footwear craft chapters"
          className="grid grid-cols-2 sm:grid-cols-4 border-t border-cocoa/14"
        >
          {CHAPTERS.map((chapter) => {
            const isActive = chapter.id === activeId;
            return (
              <button
                key={chapter.id}
                role="tab"
                id={`tab-${chapter.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${chapter.id}`}
                type="button"
                onClick={() => setActiveId(chapter.id)}
                className={`relative py-4 px-2 text-left sm:text-center transition-[color,opacity] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer focus:outline-none focus-visible:underline focus-visible:underline-offset-8 ${
                  isActive
                    ? 'text-ink-black font-medium'
                    : 'text-muted-taupe hover:text-ink-black'
                }`}
              >
                <span className="font-editorial text-lg sm:text-xl tracking-normal block">
                  {chapter.tabLabel}
                </span>
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 inset-x-0 h-[1.5px] bg-ink-black transition-[opacity,transform] duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
                    isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-Bleed Edge-to-Edge 50/50 Photo & Story Split */}
      <div
        id={`panel-${activeChapter.id}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeChapter.id}`}
        className="w-full grid grid-cols-1 lg:grid-cols-2 items-stretch border-t border-cocoa/14"
      >
        <div
          className={`relative w-full h-96 sm:h-[480px] lg:h-[660px] ${activeChapter.imageBg} overflow-hidden rounded-none`}
        >
          <Image
            src={activeChapter.imageSrc}
            alt={activeChapter.imageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            style={
              activeChapter.id === 'packaging'
                ? { objectFit: 'cover', objectPosition: 'center 42%' }
                : activeChapter.id === 'comfort'
                ? { objectFit: 'contain', objectPosition: 'center' }
                : { objectFit: 'cover', objectPosition: 'center' }
            }
            className={activeChapter.imageClass}
          />
        </div>

        <div className="px-6 sm:px-12 lg:px-16 xl:px-24 py-12 lg:py-0 flex flex-col justify-center bg-warm-white">
          <div className="max-w-lg space-y-5">
            <p className="text-[10px] uppercase tracking-[0.24em] text-cocoa font-medium">
              {activeChapter.provenance}
            </p>

            <h3 className="font-editorial text-2xl sm:text-3xl lg:text-[2.35rem] font-normal tracking-[-0.015em] text-ink-black leading-[1.14]">
              {activeChapter.title}
            </h3>

            <p className="font-editorial italic text-lg sm:text-xl text-espresso/90 leading-relaxed">
              {activeChapter.headline}
            </p>

            <p className="text-[15px] text-muted-taupe leading-[1.7] text-pretty">
              {activeChapter.description}
            </p>

            <ul className="pt-2 border-t border-cocoa/14 divide-y divide-cocoa/12 text-sm text-ink-black/85">
              {activeChapter.details.map((note, idx) => (
                <li key={idx} className="py-3 first:pt-3 last:pb-0 leading-relaxed">
                  {note}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
