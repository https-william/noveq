import { StoryBlock } from '@/types/content';

/**
 * NOVEQ Brand Story Narrative — Women, Men & Couples
 * Focused on craft, comfort, and Lagos shoemaking (zero cardboard-box obsession).
 */
export const STORY_BLOCKS: StoryBlock[] = [
  {
    id: 'origin-problem',
    eyebrow: 'Origin',
    heading: 'Why start with the leather slipper?',
    body: [
      'Across Nigeria and West Africa, the leather slip-on is worn every single day by women and men alike, from morning errands to relaxed evenings. Yet the options too often felt split between throwaway synthetic slides and loud footwear weighed down by heavy metal.',
      'We set out to make everyday leather slippers with quiet confidence: clean lines, supple Nigerian leather, and steady walking comfort.',
    ],
    accentQuote: 'Everyday footwear for women, men, and couples, pared back to what lasts.',
    image: '/images/editorial/campaign-model.jpg',
    altText: 'Editorial portrait wearing handcrafted NOVEQ leather footwear in warm Lagos daylight',
    caption: 'Designed for effortless, all-day movement',
    imagePosition: 'right',
  },
  {
    id: 'design-philosophy',
    eyebrow: 'Philosophy',
    heading: 'Nothing loud. Only line, balance, and soft natural grain.',
    body: [
      'Everything begins with how the slipper rests against bare skin. We left out stiff buckles, glossy plastic linings, and loud branding. Instead, we focus on softly shaped straps and cushioned soles wrapped in real leather.',
      'Whether flat, elevated on a platform, cut wider for men, or matched as a couples set, every millimeter serves real comfort.',
    ],
    image: '/images/catalog/couples/hero-burgundy-staged.jpg',
    altText: 'NOVEQ staggered burgundy collection showing matched women and men leather pairs',
    caption: 'Stitched black woven NOVEQ label on every footbed',
    imagePosition: 'left',
  },
  {
    id: 'craft-context',
    eyebrow: 'Craft',
    heading: 'Handcrafted in Lagos. Built to last.',
    body: [
      'Every NOVEQ pair is shaped side-by-side with experienced shoemakers in Lagos. We skip hurried factory glue-lines so every hide, strap edge, and stitched woven heel label receives hands-on care.',
      'Small-batch production gives our workshop partners the time to trim edges smooth and inspect every pair individually before dispatch.',
    ],
    image: '/images/editorial/artisan-workshop.jpg',
    altText: 'Experienced Nigerian shoemaker hand-stitching a NOVEQ leather strap at the Lagos workbench',
    caption: 'Hand-cut straps, careful stitching, and smooth edge finishing in Lagos',
    imagePosition: 'right',
  },
];
