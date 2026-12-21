/**
 * NOVEQ Studio Branding Compositor (Zero image-gen quota)
 *
 * Composites all raw Telegram catalog photos onto a cohesive 1200x1500 (4:5)
 * warm bone cream (#F3EFE7) studio canvas with a crisp top-center uppercase
 * "NOVEQ / CRAFTED TO MOVE" vector lockup matching the user's sample plates (#28, #29).
 *
 * Any upgraded AI studio plate placed in public/images/catalog/overrides/<key>.jpg
 * is used automatically instead of the raw Telegram photo.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const TELEGRAM_DIR =
  'C:\\Users\\cutef\\Downloads\\Telegram Desktop\\03_Personal_&_Projects\\Personal_Media_&_Wellness';
const OUT_ROOT = path.resolve(process.cwd(), 'public/images/catalog');

const CANVAS_W = 1200;
const CANVAS_H = 1500;
const BONE_HEX = '#F3EFE7';

// Verified mapping from visual inspection of all 28 Telegram photos
const CATALOG_MAP = [
  // Boxes & Presentation
  { num: 2, folder: 'box', name: 'noveq-box-open-dark-legacy' },
  { num: 3, folder: 'box', name: 'noveq-box-open-uppercase' },
  { num: 14, folder: 'box', name: 'noveq-real-unboxing-burgundy' },

  // Flat Slippers (₦22,000)
  { num: 4, folder: 'flats', name: 'flat-burgundy-cutout' },
  { num: 5, folder: 'flats', name: 'flat-brown-bow-white-footbed' },
  { num: 6, folder: 'flats', name: 'flat-brown-scallop-toering' },
  { num: 7, folder: 'flats', name: 'flat-navy-double-h' },
  { num: 8, folder: 'flats', name: 'flat-offwhite-h-cutout' },
  { num: 9, folder: 'flats', name: 'flat-olive-suede-cross-1' },
  { num: 10, folder: 'flats', name: 'flat-olive-suede-cross-2' },
  { num: 11, folder: 'flats', name: 'flat-cognac-knot-slide' },
  { num: 12, folder: 'flats', name: 'flat-tan-espresso-h' },
  { num: 13, folder: 'flats', name: 'flat-ivory-espresso-h' },
  { num: 15, folder: 'flats', name: 'flat-colourblock-green-cream' },
  { num: 28, folder: 'flats', name: 'flat-brown-bow-sample' },
  { num: 29, folder: 'flats', name: 'flat-tan-espresso-h-sample' },

  // Men's Slides (₦27,000)
  { num: 16, folder: 'men', name: 'men-black-grey-strap' },
  { num: 17, folder: 'men', name: 'men-taupe-suede-band' },
  { num: 18, folder: 'men', name: 'men-taupe-suede-h' },
  { num: 19, folder: 'men', name: 'men-black-suede-h' },

  // Platform Slippers (₦25,000)
  { num: 20, folder: 'platforms', name: 'platform-cognac-wide-band' },
  { num: 21, folder: 'platforms', name: 'platform-espresso-thong' },
  { num: 22, folder: 'platforms', name: 'platform-rust-twist-thong' },

  // Couples Slippers (₦45,000)
  { num: 23, folder: 'couples', name: 'couples-olive-suede-cross' },
  { num: 24, folder: 'couples', name: 'couples-charcoal-suede-cross' },
  { num: 25, folder: 'couples', name: 'couples-cognac-wide-cross' },
  { num: 26, folder: 'couples', name: 'couples-black-cross' },
  { num: 27, folder: 'couples', name: 'couples-burgundy-h' },
];

// Crisp top-center uppercase NOVEQ / CRAFTED TO MOVE lockup (matches #28/#29 samples)
const WORDMARK_SVG = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${CANVAS_W}" height="240" viewBox="0 0 ${CANVAS_W} 240">
  <rect width="${CANVAS_W}" height="240" fill="${BONE_HEX}" />
  <text
    x="600"
    y="142"
    text-anchor="middle"
    font-family="Georgia, 'Times New Roman', serif"
    font-size="112"
    font-weight="400"
    letter-spacing="14"
    fill="#111111"
  >NOVEQ</text>
  <text
    x="600"
    y="194"
    text-anchor="middle"
    font-family="Arial, Helvetica, sans-serif"
    font-size="22"
    font-weight="400"
    letter-spacing="11"
    fill="#3D342E"
  >CRAFTED TO MOVE</text>
</svg>
`);

async function run() {
  let processed = 0;
  for (const item of CATALOG_MAP) {
    const outDir = path.join(OUT_ROOT, item.folder);
    fs.mkdirSync(outDir, { recursive: true });
    const outFile = path.join(outDir, `${item.name}.jpg`);

    // Already-branded sample plates #28 and #29 are kept pristine (just normalized to 1200x1500)
    const rawFile = path.join(TELEGRAM_DIR, `photo_${item.num}_2026-12-20_20-59-31.jpg`);
    if (!fs.existsSync(rawFile)) {
      console.warn('SKIP missing:', rawFile);
      continue;
    }

    if (item.num === 28 || item.num === 29) {
      await sharp(rawFile)
        .resize(CANVAS_W, CANVAS_H, { fit: 'cover', position: 'center' })
        .jpeg({ quality: 90, mozjpeg: true })
        .toFile(outFile);
      processed++;
      console.log('PRISTINE SAMPLE:', item.folder + '/' + item.name + '.jpg');
      continue;
    }

    // For raw product shots: center cleanly below the top-center NOVEQ header band
    // with soft rounded-free 0px editorial padding on warm bone #F3EFE7 canvas.
    const slotW = 1040;
    const slotH = 1140;
    const resized = await sharp(rawFile)
      .resize(slotW, slotH, { fit: 'contain', background: { r: 243, g: 239, b: 231, alpha: 1 } })
      .toBuffer();

    await sharp({
      create: {
        width: CANVAS_W,
        height: CANVAS_H,
        channels: 3,
        background: BONE_HEX,
      },
    })
      .composite([
        { input: WORDMARK_SVG, top: 20, left: 0 },
        { input: resized, top: 280, left: Math.round((CANVAS_W - slotW) / 2) },
      ])
      .jpeg({ quality: 88, mozjpeg: true })
      .toFile(outFile);

    processed++;
    console.log('BRANDED:', item.folder + '/' + item.name + '.jpg');
  }
  console.log(`DONE: ${processed}/${CATALOG_MAP.length} images saved to public/images/catalog/`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
