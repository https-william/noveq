import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

/**
 * Cleans every catalog plate in public/images/catalog/{flats,men,platforms,couples}/
 * so the /shop grid shows UNIFORM, zero-text-spam studio product photography on
 * crisp warm-white gallery paper (#F7F6F3).
 *
 * The NOVEQ logo lives cleanly where it belongs: on the stitched black woven
 * heel label and the matte black box — NOT repeated 11 times as baked-in text.
 */

const GALLERY_BG = { r: 247, g: 246, b: 243, alpha: 1 }; // #F7F6F3
const OUT_W = 1200;
const OUT_H = 1500;

const ARTIFACT_DIR =
  'C:\\Users\\cutef\\.gemini\\antigravity\\brain\\3be15acb-6865-4a78-8cbc-a308c2a98146';

const AI_CLEAN_SOURCES = [
  {
    prefix: 'noveq_burgundy_couples_slides_',
    dest: 'public/images/catalog/couples/couples-burgundy-h.jpg',
  },
  {
    prefix: 'noveq_colourblock_slides_studio_v3_',
    dest: 'public/images/catalog/flats/flat-colourblock-green-cream.jpg',
  },
  {
    prefix: 'noveq_mens_slides_flatlay_',
    dest: 'public/images/catalog/men/men-black-grey-strap.jpg',
  },
  {
    prefix: 'noveq_platform_slides_studio_',
    dest: 'public/images/catalog/platforms/platform-cognac-wide-band.jpg',
  },
];

// Clean raw Telegram photos #28/#29 (the two sample plates that had HUGE baked-in NOVEQ headers)
// by cropping strictly below the top wordmark zone (top 28% = text header).
const SAMPLE_CROP_FILES = new Set([
  'flat-brown-bow-sample.jpg',
  'flat-tan-brown-h-sample.jpg',
]);

async function processCleanPlate(inputPath, outputPath, topCropPct = 0.0) {
  const meta = await sharp(inputPath).metadata();
  const w = meta.width || 1200;
  const h = meta.height || 1500;

  const cropTop = Math.round(h * topCropPct);
  const cropH = Math.max(100, h - cropTop);

  const cropped = await sharp(inputPath)
    .extract({ left: 0, top: cropTop, width: w, height: cropH })
    .resize({
      width: OUT_W - 80,
      height: OUT_H - 120,
      fit: 'inside',
      withoutEnlargement: false,
    })
    .toBuffer();

  await sharp({
    create: {
      width: OUT_W,
      height: OUT_H,
      channels: 4,
      background: GALLERY_BG,
    },
  })
    .composite([{ input: cropped, gravity: 'center' }])
    .flatten({ background: GALLERY_BG })
    .jpeg({ quality: 90, chromaSubsampling: '4:4:4', mozjpeg: true })
    .toFile(outputPath);
}

async function run() {
  // 1. Re-render the 4 flagship AI studio plates WITHOUT the SVG wordmark overlay
  const artFiles = fs.existsSync(ARTIFACT_DIR) ? fs.readdirSync(ARTIFACT_DIR) : [];
  for (const item of AI_CLEAN_SOURCES) {
    const match = artFiles.find((f) => f.startsWith(item.prefix) && f.endsWith('.jpg'));
    if (!match) {
      console.warn('MISSING AI SOURCE:', item.prefix);
      continue;
    }
    const srcPath = path.join(ARTIFACT_DIR, match);
    const outPath = path.join(process.cwd(), item.dest);
    await processCleanPlate(srcPath, outPath, 0.0);
    console.log('AI_CLEAN:', item.dest);
  }

  // 2. Clean the 2 huge-logo sample plates (#28 and #29) by cropping the baked-in header (top 28%)
  //    AND crop the smaller SVG header band (top 14%) off the other sharp-composited catalog plates.
  const categories = ['flats', 'men', 'platforms', 'couples'];
  const aiDestSet = new Set(AI_CLEAN_SOURCES.map((a) => path.basename(a.dest)));

  let count = 0;
  for (const cat of categories) {
    const dir = path.join(process.cwd(), 'public', 'images', 'catalog', cat);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith('.jpg')) continue;
      if (aiDestSet.has(file)) continue;

      const fullPath = path.join(dir, file);
      const tmpPath = fullPath + '.tmp';
      const cropTopPct = SAMPLE_CROP_FILES.has(file) ? 0.28 : 0.145;
      await processCleanPlate(fullPath, tmpPath, cropTopPct);
      fs.renameSync(tmpPath, fullPath);
      count++;
    }
  }

  console.log(`CLEAN_COMPLETE: 4 AI studio heroes + ${count} catalog plates normalized on #F7F6F3 (no text spam).`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
