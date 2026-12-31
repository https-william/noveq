import { Product, Collection } from '@/types/commerce';
import { WORLDWIDE_WOMEN_SIZES } from '@/config/sizing';

function buildWorldwideSizeList(available: boolean) {
  return WORLDWIDE_WOMEN_SIZES.map((spec) => ({
    size: spec.eu,
    available,
    stockCount: available ? 1 : 0,
  }));
}

function buildMensSizeList(available: boolean) {
  return ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45', 'EU 46'].map((size) => ({
    size,
    available,
    stockCount: available ? 1 : 0,
  }));
}

const STANDARD_SHIPPING =
  'Made to order in Lagos. 5 business days benchcraft plus 2 business days tracked courier delivery nationwide (7 business days total).';

const STANDARD_CARE =
  'Wipe clean with a soft dry cloth after wear. Store flat in a cool, dry place away from direct sunlight.';

/**
 * NOVEQ Full Catalog — Clean Studio Photography Only (Zero hands, feet, competitor boxes, or nylon).
 * Every distinct silhouette stands as its own product. Only genuine identical-silhouette leather
 * shadeways share a colour swatch rail (e.g., The Weave Slide Pam).
 *
 * Flats ₦22k · Platforms ₦25k · Men ₦27k · Couples ₦45k
 */
export const DROP_001_PRODUCTS: Product[] = [
  // ── FLATS (₦22,000) ──
  {
    name: 'The Bow Thong Flat',
    slug: 'the-bow-thong-flat',
    collection: 'NOVEQ Collection',
    category: 'flats',
    gender: 'women',
    price: 22000,
    currency: 'NGN',
    colour: 'Espresso & Ivory',
    colourHex: '#3B2219',
    colours: [
      {
        name: 'Espresso',
        hex: '#3B2219',
        imageSrc: '/images/catalog/flats/bow-thong-suede-chair.jpg',
      },
    ],
    stock: 15,
    material:
      'Soft Nigerian leather knotted bow upper, crisp ivory cushioned footbed, and stitched uppercase NOVEQ woven heel label.',
    care: STANDARD_CARE,
    dimensions_weight: 'Weight: ~320g per pair. Low flat sole.',
    description:
      'Sculpted espresso leather bow cinched above a crisp ivory cushioned footbed. Built for effortless everyday polish across warm Lagos days.',
    design_note: 'Paired bow geometry with contrast footbed tonal clarity.',
    charm_option: { supported: false },
    publish_status: 'published',
    fit_notes: 'True to size across EU 34 to EU 44.',
    shipping_notes: STANDARD_SHIPPING,
    images: [
      {
        src: '/images/catalog/flats/bow-thong-suede-chair.jpg',
        alt: 'NOVEQ The Bow Thong Flat in Espresso and Ivory styled on a brown suede chair',
        viewType: 'hero',
      },
      {
        src: '/images/catalog/flats/flat-brown-bow-sample.jpg',
        alt: 'NOVEQ The Bow Thong Flat in Espresso and Ivory on warm gallery paper',
        viewType: 'detail',
      },
      {
        src: '/images/catalog/box/noveq-box-ochre-ledge.jpg',
        alt: 'Closed matte-black NOVEQ rigid presentation box in afternoon sunlight',
        viewType: 'packaging',
      },
    ],
    sizes: buildWorldwideSizeList(true),
  },
  {
    name: 'The H-Strap Flat',
    slug: 'the-h-strap-flat',
    collection: 'NOVEQ Collection',
    category: 'flats',
    gender: 'unisex',
    price: 22000,
    currency: 'NGN',
    colour: 'Tan & Espresso',
    colourHex: '#9C6B43',
    colours: [
      {
        name: 'Tan & Espresso',
        hex: '#9C6B43',
        imageSrc: '/images/catalog/flats/flat-tan-espresso-h-sample.jpg',
      },
    ],
    stock: 20,
    material:
      'Architectural H-cutout upper in supple Nigerian leather, padded flat sole, and stitched uppercase NOVEQ woven heel label.',
    care: STANDARD_CARE,
    dimensions_weight: 'Weight: ~350g per pair.',
    description:
      'Clean architectural H-cutout flat slide crafted for effortless daily rotation from denim to native wear.',
    design_note: 'Cut cleanly with smooth hand-sealed borders that soften to your foot.',
    charm_option: { supported: false },
    publish_status: 'published',
    fit_notes: 'True to size across EU 34 to EU 44.',
    shipping_notes: STANDARD_SHIPPING,
    images: [
      {
        src: '/images/catalog/flats/flat-tan-espresso-h-sample.jpg',
        alt: 'NOVEQ The H-Strap Flat in Tan and Espresso',
        viewType: 'hero',
      },
      {
        src: '/images/catalog/box/noveq-box-hero.jpg',
        alt: 'NOVEQ matte black presentation box',
        viewType: 'packaging',
      },
    ],
    sizes: buildWorldwideSizeList(true),
  },
  {
    name: 'The Colourblock Flat',
    slug: 'the-colourblock-flat',
    collection: 'NOVEQ Collection',
    category: 'flats',
    gender: 'women',
    price: 22000,
    currency: 'NGN',
    colour: 'Forest & Cream',
    colourHex: '#2F553D',
    colours: [
      {
        name: 'Forest & Cream',
        hex: '#2F553D',
        imageSrc: '/images/catalog/flats/flat-colourblock-green-cream.jpg',
      },
    ],
    stock: 12,
    material:
      'Layered natural Nigerian leather in chocolate brown, forest green, and warm cream with stitched uppercase NOVEQ woven heel label.',
    care: STANDARD_CARE,
    description:
      'Three quiet earth tones interlocked across a square-toe flat leather silhouette for warm-weather ease.',
    design_note: 'Tonal contrast crafted strictly with natural-dyed leather panels.',
    charm_option: { supported: false },
    publish_status: 'published',
    fit_notes: 'True to size across EU 34 to EU 44.',
    shipping_notes: STANDARD_SHIPPING,
    images: [
      {
        src: '/images/catalog/flats/flat-colourblock-green-cream.jpg',
        alt: 'NOVEQ The Colourblock Flat in forest green, warm cream, and espresso leather',
        viewType: 'hero',
      },
      {
        src: '/images/catalog/box/noveq-box-hero.jpg',
        alt: 'NOVEQ matte black box with @noveqthebrand handles',
        viewType: 'packaging',
      },
    ],
    sizes: buildWorldwideSizeList(true),
  },
  {
    name: 'The Cognac Knot Flat',
    slug: 'the-cognac-knot-flat',
    collection: 'NOVEQ Collection',
    category: 'flats',
    gender: 'women',
    price: 22000,
    currency: 'NGN',
    colour: 'Cognac',
    colourHex: '#8C4D2B',
    colours: [
      {
        name: 'Cognac',
        hex: '#8C4D2B',
        imageSrc: '/images/catalog/flats/flat-cognac-knot-slide.jpg',
      },
    ],
    stock: 15,
    material:
      'Interlocking warm cognac Nigerian leather straps with contrast perimeter stitching and stitched uppercase NOVEQ woven heel label.',
    care: STANDARD_CARE,
    dimensions_weight: 'Weight: ~340g per pair. Low flat sole.',
    description:
      'Multi-band cognac leather slide cinched cleanly across the center instep with smooth padded sole support.',
    design_note: 'Stitched natural-grain straps soften effortlessly to the foot.',
    charm_option: { supported: false },
    publish_status: 'published',
    fit_notes: 'True to size across EU 34 to EU 44.',
    shipping_notes: STANDARD_SHIPPING,
    images: [
      {
        src: '/images/catalog/flats/flat-cognac-knot-slide.jpg',
        alt: 'NOVEQ The Cognac Knot Flat leather slide on warm gallery paper',
        viewType: 'hero',
      },
      {
        src: '/images/catalog/flats/flat-cognac-knot-seated-editorial.jpg',
        alt: 'Seated editorial look wearing NOVEQ The Cognac Knot Flat in warm daylight',
        viewType: 'foot',
      },
      {
        src: '/images/catalog/box/noveq-box-ochre-ledge.jpg',
        alt: 'Closed matte-black NOVEQ rigid presentation box',
        viewType: 'packaging',
      },
    ],
    sizes: buildWorldwideSizeList(true),
  },
  {
    name: 'The Burgundy Cross Flat',
    slug: 'the-burgundy-cross-flat',
    collection: 'NOVEQ Collection',
    category: 'flats',
    gender: 'women',
    price: 22000,
    currency: 'NGN',
    colour: 'Burgundy',
    colourHex: '#5A2028',
    colours: [
      {
        name: 'Burgundy',
        hex: '#5A2028',
        imageSrc: '/images/catalog/flats/flat-burgundy-cross-editorial.jpg',
      },
    ],
    stock: 15,
    material:
      'Deep matte burgundy pebbled Nigerian leather wide criss-cross straps with stitched uppercase NOVEQ woven black heel label.',
    care: STANDARD_CARE,
    dimensions_weight: 'Weight: ~330g per pair. Low flat sole.',
    description:
      'Wide sculptural criss-cross leather straps in deep burgundy finished with our signature woven heel label.',
    design_note: 'Cross-band geometry holds the forefoot securely with zero pinching.',
    charm_option: { supported: false },
    publish_status: 'published',
    fit_notes: 'True to size across EU 34 to EU 44.',
    shipping_notes: STANDARD_SHIPPING,
    images: [
      {
        src: '/images/catalog/flats/flat-burgundy-cross-editorial.jpg',
        alt: 'NOVEQ The Burgundy Cross Flat leather slides held against pleated ivory knit',
        viewType: 'hero',
      },
      {
        src: '/images/catalog/box/noveq-box-ochre-ledge.jpg',
        alt: 'Closed matte-black NOVEQ rigid presentation box',
        viewType: 'packaging',
      },
    ],
    sizes: buildWorldwideSizeList(true),
  },
  {
    name: 'The Weave Slide',
    slug: 'the-weave-slide-pam',
    collection: 'NOVEQ Collection',
    category: 'flats',
    gender: 'unisex',
    price: 22000,
    currency: 'NGN',
    colour: 'Black',
    colourHex: '#141414',
    colours: [
      {
        name: 'Black',
        hex: '#141414',
        imageSrc: '/images/products/the-weave-black.jpg',
      },
      {
        name: 'Burgundy',
        hex: '#5B1E28',
        imageSrc: '/images/products/the-weave-burgundy.jpg',
      },
      {
        name: 'Off White',
        hex: '#EFE9DF',
        imageSrc: '/images/products/the-weave-off-white.jpg',
      },
      {
        name: 'Army Green',
        hex: '#4B5320',
        imageSrc: '/images/products/the-weave-army-green.jpg',
      },
      {
        name: 'Espresso',
        hex: '#3B2219',
        imageSrc: '/images/products/the-weave-dark-brown.jpg',
      },
    ],
    stock: 20,
    material:
      'Hand-braided straps in soft Nigerian leather, cushioned square-toe footbed, and stitched uppercase NOVEQ woven heel label.',
    care: STANDARD_CARE,
    dimensions_weight: 'Weight: ~380g per pair. Sole thickness: 12mm heel, 8mm forefoot.',
    description:
      'Hand-braided leather straps across a balanced square-toe sole. Refined, versatile, and built for everyday movement.',
    design_note: 'Interlocking weave holds gentle structure without pinching bare skin.',
    charm_option: { supported: false },
    publish_status: 'published',
    fit_notes: 'True to size across EU 34 to EU 44.',
    shipping_notes: STANDARD_SHIPPING,
    images: [
      {
        src: '/images/products/the-weave-black.jpg',
        alt: 'NOVEQ The Weave Slide in Black leather',
        viewType: 'hero',
      },
      {
        src: '/images/products/the-weave-burgundy.jpg',
        alt: 'NOVEQ The Weave Slide in Burgundy leather',
        viewType: 'detail',
      },
      {
        src: '/images/products/the-weave-dark-brown.jpg',
        alt: 'NOVEQ The Weave Slide in Espresso leather',
        viewType: 'detail',
      },
      {
        src: '/images/products/the-weave-army-green.jpg',
        alt: 'NOVEQ The Weave Slide in Army Green leather',
        viewType: 'detail',
      },
      {
        src: '/images/products/the-weave-off-white.jpg',
        alt: 'NOVEQ The Weave Slide in Off White leather',
        viewType: 'detail',
      },
    ],
    sizes: buildWorldwideSizeList(true),
  },

  // ── MEN'S SLIDES (₦27,000) ──
  {
    name: 'The Slate Men’s Slide',
    slug: 'the-slate-mens-slide',
    collection: 'NOVEQ Men',
    category: 'men',
    gender: 'men',
    price: 27000,
    currency: 'NGN',
    colour: 'Slate & Black',
    colourHex: '#59636E',
    colours: [
      {
        name: 'Slate & Black',
        hex: '#59636E',
        imageSrc: '/images/catalog/men/men-black-grey-strap.jpg',
      },
    ],
    stock: 15,
    material:
      'Heavy-grain black suede upper paired with a smooth slate-grey leather keeper strap, cushioned footbed, and stitched uppercase NOVEQ woven heel label.',
    care: STANDARD_CARE,
    dimensions_weight: 'Weight: ~460g per pair. Cushioned men’s sole profile.',
    description:
      'Structured men’s leather and suede slide engineered for all-day weight distribution and sharp everyday poise.',
    design_note: 'Wider men’s footbed geometry with clean minimal hardware keeper.',
    charm_option: { supported: false },
    publish_status: 'published',
    fit_notes: 'True to size across EU 40 to EU 46.',
    shipping_notes: STANDARD_SHIPPING,
    images: [
      {
        src: '/images/catalog/men/men-slate-travertine-editorial.jpg',
        alt: 'NOVEQ The Slate Men’s Slide in sunlit travertine and warm plaster studio light',
        viewType: 'hero',
      },
      {
        src: '/images/catalog/men/men-black-grey-strap.jpg',
        alt: 'NOVEQ The Slate Men’s Slide in black suede and slate grey leather',
        viewType: 'detail',
      },
      {
        src: '/images/catalog/men/men-kaftan-slate-editorial.jpg',
        alt: 'Editorial walking stride wearing NOVEQ Slate Men’s Slides with cream kaftan on travertine stone',
        viewType: 'foot',
      },
      {
        src: '/images/catalog/box/noveq-box-hero.jpg',
        alt: 'NOVEQ matte black box with @noveqthebrand handles',
        viewType: 'packaging',
      },
    ],
    sizes: buildMensSizeList(true),
  },
  {
    name: 'The Heritage H Men’s Slide',
    slug: 'the-heritage-h-mens-slide',
    collection: 'NOVEQ Men',
    category: 'men',
    gender: 'men',
    price: 27000,
    currency: 'NGN',
    colour: 'Black',
    colourHex: '#141414',
    colours: [
      {
        name: 'Black',
        hex: '#141414',
        imageSrc: '/images/catalog/men/men-black-suede-h.jpg',
      },
    ],
    stock: 15,
    material:
      'Black leather H-cutout upper over a soft ivory leather footbed with stitched uppercase NOVEQ woven heel label.',
    care: STANDARD_CARE,
    description:
      'Understated H-cutout men’s slide pairing matte black leather against a bright ivory cushioned insole.',
    design_note: 'Tailored profile designed to transition effortlessly from native kaftans to resort linen.',
    charm_option: { supported: false },
    publish_status: 'published',
    fit_notes: 'True to size across EU 40 to EU 46.',
    shipping_notes: STANDARD_SHIPPING,
    images: [
      {
        src: '/images/catalog/men/men-black-suede-h.jpg',
        alt: 'NOVEQ The Heritage H Men’s Slide in black leather with ivory footbed',
        viewType: 'hero',
      },
      {
        src: '/images/catalog/men/men-stool-hero.jpg',
        alt: 'Dark-skin Nigerian man seated on blackened-oak stool wearing NOVEQ black leather H-cutout slides',
        viewType: 'foot',
      },
      {
        src: '/images/catalog/box/noveq-box-ochre-ledge.jpg',
        alt: 'Closed matte-black NOVEQ rigid presentation box',
        viewType: 'packaging',
      },
    ],
    sizes: buildMensSizeList(true),
  },

  // ── PLATFORMS (₦25,000) ──
  {
    name: 'The Cognac Platform Slide',
    slug: 'the-cognac-platform-slide',
    collection: 'NOVEQ Platforms',
    category: 'platforms',
    gender: 'women',
    price: 25000,
    currency: 'NGN',
    colour: 'Cognac',
    colourHex: '#9C5B2E',
    colours: [
      {
        name: 'Cognac',
        hex: '#9C5B2E',
        imageSrc: '/images/catalog/platforms/platform-cognac-wide-band.jpg',
      },
    ],
    stock: 14,
    material:
      'Smooth cognac Nigerian leather wide strap and padded footbed set atop an elevated matte black 30mm platform sole with stitched uppercase NOVEQ woven heel label.',
    care: STANDARD_CARE,
    dimensions_weight: 'Platform height: ~30mm.',
    description:
      'Bold architectural height balanced by a softly padded cognac leather upper and lightweight matte black platform base.',
    design_note: 'Sculpted square perimeter gives quiet elevation with stable all-day footing.',
    charm_option: { supported: false },
    publish_status: 'published',
    fit_notes: 'True to size across EU 34 to EU 44.',
    shipping_notes: STANDARD_SHIPPING,
    images: [
      {
        src: '/images/catalog/platforms/platform-cognac-wide-band.jpg',
        alt: 'NOVEQ The Cognac Platform Slide on warm cream studio canvas',
        viewType: 'hero',
      },
      {
        src: '/images/catalog/box/noveq-box-hero.jpg',
        alt: 'NOVEQ matte black box packaging',
        viewType: 'packaging',
      },
    ],
    sizes: buildWorldwideSizeList(true),
  },
  {
    name: 'The Espresso Thong Platform',
    slug: 'the-twist-thong-platform',
    collection: 'NOVEQ Platforms',
    category: 'platforms',
    gender: 'women',
    price: 25000,
    currency: 'NGN',
    colour: 'Espresso',
    colourHex: '#3B2219',
    colours: [
      {
        name: 'Espresso',
        hex: '#3B2219',
        imageSrc: '/images/catalog/platforms/platform-espresso-thong.jpg',
      },
    ],
    stock: 14,
    material:
      'Supple dark espresso Nigerian leather thong strap mounted on a contoured cushioned platform sole with stitched uppercase NOVEQ woven heel label.',
    care: STANDARD_CARE,
    description:
      'Elevated thong platform finished in deep espresso with soft rounded toe-post ergonomics.',
    design_note: 'Padded curved base supports the arch cleanly across taller soles.',
    charm_option: { supported: false },
    publish_status: 'published',
    fit_notes: 'True to size across EU 34 to EU 44.',
    shipping_notes: STANDARD_SHIPPING,
    images: [
      {
        src: '/images/catalog/platforms/platform-espresso-thong.jpg',
        alt: 'NOVEQ The Espresso Thong Platform slide',
        viewType: 'hero',
      },
      {
        src: '/images/catalog/platforms/platform-espresso-corduroy-editorial.jpg',
        alt: 'Editorial look wearing NOVEQ dark espresso leather thong platform slides',
        viewType: 'foot',
      },
      {
        src: '/images/catalog/box/noveq-box-ochre-ledge.jpg',
        alt: 'Closed matte-black NOVEQ rigid presentation box on limestone ledge',
        viewType: 'packaging',
      },
    ],
    sizes: buildWorldwideSizeList(true),
  },

  // ── COUPLES SETS (₦45,000) ──
  {
    name: 'The Burgundy Couples Set',
    slug: 'the-burgundy-couples-set',
    collection: 'NOVEQ Couples',
    category: 'couples',
    gender: 'couples',
    price: 45000,
    currency: 'NGN',
    colour: 'Burgundy',
    colourHex: '#5A2028',
    colours: [
      {
        name: 'Burgundy',
        hex: '#5A2028',
        imageSrc: '/images/catalog/couples/hero-burgundy-staged.jpg',
      },
    ],
    stock: 10,
    material:
      'Two matching handcrafted pairs (1 men’s + 1 women’s) in deep burgundy Nigerian leather with stitched uppercase NOVEQ woven black heel labels on all four slides.',
    care: STANDARD_CARE,
    description:
      'Paired deep burgundy leather silhouettes crafted for two. Includes one structured men’s band slide and one refined women’s H-cutout slide boxed together.',
    design_note: 'Matched hide lots so both pairs share the exact same oxblood undertone.',
    charm_option: { supported: false },
    publish_status: 'published',
    fit_notes: 'Choose both Her size (EU 34–44) and His size (EU 40–46) on this page.',
    shipping_notes: STANDARD_SHIPPING,
    images: [
      {
        src: '/images/catalog/couples/hero-burgundy-staged.jpg',
        alt: 'NOVEQ The Burgundy Couples Set with matched women H-cutout pair and men wide-band pair',
        viewType: 'hero',
      },
      {
        src: '/images/catalog/couples/couples-burgundy-h.jpg',
        alt: 'NOVEQ The Burgundy Couples Set showing all four matching leather slides',
        viewType: 'detail',
      },
      {
        src: '/images/catalog/couples/couples-burgundy-pov.jpg',
        alt: 'Overhead toe-to-toe editorial portrait of a Nigerian couple wearing matching NOVEQ burgundy leather slides',
        viewType: 'foot',
      },
    ],
    sizes: buildWorldwideSizeList(true),
  },
  {
    name: 'The Resort H Couples Set',
    slug: 'the-resort-h-couples-set',
    collection: 'NOVEQ Couples',
    category: 'couples',
    gender: 'couples',
    price: 45000,
    currency: 'NGN',
    colour: 'Ivory & Black',
    colourHex: '#EFE9DF',
    colours: [
      {
        name: 'Ivory & Black',
        hex: '#EFE9DF',
        imageSrc: '/images/catalog/couples/couples-resort-beach-editorial.jpg',
      },
    ],
    stock: 10,
    material:
      'Matched women’s ivory H-cutout flat pair and men’s black grained leather H-cutout pair with cushioned ivory footbeds and stitched uppercase NOVEQ heel labels.',
    care: STANDARD_CARE,
    description:
      'High-contrast resort duo for two: crisp matte ivory for her paired beside grained black leather for him.',
    design_note: 'Choose both Her size (EU 34–44) and His size (EU 40–46) on this page.',
    charm_option: { supported: false },
    publish_status: 'published',
    fit_notes: 'True to size across EU 34–44 (Her) and EU 40–46 (His).',
    shipping_notes: STANDARD_SHIPPING,
    images: [
      {
        src: '/images/catalog/couples/couples-resort-beach-editorial.jpg',
        alt: 'Nigerian couple relaxing at sunset wearing NOVEQ ivory and black H-cutout couples slides',
        viewType: 'hero',
      },
      {
        src: '/images/catalog/box/noveq-box-ochre-ledge.jpg',
        alt: 'Closed matte-black NOVEQ rigid presentation box',
        viewType: 'packaging',
      },
    ],
    sizes: buildWorldwideSizeList(true),
  },
];

export const DROP_001_COLLECTION: Collection = {
  name: 'NOVEQ Collection',
  slug: 'drop-001',
  title: 'NOVEQ Collection — Flats, Men, Platforms & Couples',
  short_intro:
    'Contemporary Nigerian leather slippers handcrafted in Lagos for women, men, and couples.',
  products: DROP_001_PRODUCTS,
  editorial_copy:
    'Built around everyday movement, refined form, and honest Lagos craftsmanship across Flats, Men’s Slides, Platforms, and Couples Sets.',
  publish_date: '2026-12-20',
  publish_status: 'published',
};

export function getProductBySlug(slug: string): Product | undefined {
  const bySlug = (targetSlug: string) =>
    DROP_001_PRODUCTS.find((p) => p.slug === targetSlug);
  return bySlug(slug) || DROP_001_PRODUCTS[0];
}

export function getAllProducts(): Product[] {
  return DROP_001_PRODUCTS;
}
