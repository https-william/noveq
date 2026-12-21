import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ARTIFACT_DIR =
  'C:\\Users\\cutef\\.gemini\\antigravity\\brain\\3be15acb-6865-4a78-8cbc-a308c2a98146';

const WORDMARK_SVG = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="240" viewBox="0 0 1200 240">
  <text x="600" y="142" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="112" font-weight="400" letter-spacing="14" fill="#111111">NOVEQ</text>
  <text x="600" y="194" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="400" letter-spacing="11" fill="#3D342E">CRAFTED TO MOVE</text>
</svg>
`);

async function compositePlate(srcPath, destRel, { withWordmark = true, width = 1200, height = 1500 } = {}) {
  if (!fs.existsSync(srcPath)) {
    console.warn('MISSING:', srcPath);
    return;
  }
  const dest = path.resolve(process.cwd(), destRel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const base = await sharp(srcPath).resize(width, height, { fit: 'cover', position: 'center' }).toBuffer();
  if (withWordmark) {
    await sharp(base)
      .composite([{ input: WORDMARK_SVG, top: 28, left: 0 }])
      .jpeg({ quality: 90, mozjpeg: true })
      .toFile(dest);
  } else {
    await sharp(base).jpeg({ quality: 92, mozjpeg: true }).toFile(dest);
  }
  console.log('UPDATED:', destRel);
}

async function run() {
  const files = fs.readdirSync(ARTIFACT_DIR);
  const findLatest = (prefix) => {
    const matches = files.filter((f) => f.startsWith(prefix) && f.endsWith('.jpg')).sort();
    return matches.length ? path.join(ARTIFACT_DIR, matches[matches.length - 1]) : null;
  };

  const boxHero = findLatest('noveq_luxury_box_studio_');
  if (boxHero) {
    await compositePlate(boxHero, 'public/images/catalog/box/noveq-box-hero.jpg', {
      withWordmark: false,
      width: 1400,
      height: 1050,
    });
    // Also refresh the brand unboxing plate used across homepage, PDP, and cart drawer
    await compositePlate(boxHero, 'public/images/brand/real-unboxing-burgundy.jpg', {
      withWordmark: false,
      width: 1200,
      height: 900,
    });
  }

  const couplesBurgundy = findLatest('noveq_burgundy_couples_slides_');
  if (couplesBurgundy) {
    await compositePlate(couplesBurgundy, 'public/images/catalog/couples/couples-burgundy-h.jpg');
  }

  const flat15 = findLatest('noveq_colourblock');
  if (flat15) {
    await compositePlate(flat15, 'public/images/catalog/flats/flat-colourblock-green-cream.jpg');
  }

  const men16 = findLatest('noveq_mens_');
  if (men16) {
    await compositePlate(men16, 'public/images/catalog/men/men-black-grey-strap.jpg');
  }

  const plat20 = findLatest('noveq_platform_slides_studio_');
  if (plat20) {
    await compositePlate(plat20, 'public/images/catalog/platforms/platform-cognac-wide-band.jpg');
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
