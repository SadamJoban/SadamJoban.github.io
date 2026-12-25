/**
 * Generate every logo / favicon asset from one source image.
 * ---------------------------------------------------------------------------
 * Usage:
 *   node scripts/make-icons.mjs path/to/your-logo.png
 *
 * The source should be square and at least 512×512 (1024×1024 is ideal).
 * A non-square image is centre-cropped to a square first.
 *
 * Files written:
 *   public/images/logo-640.png      large logo (registry "large")
 *   public/images/logo-280.png      header / footer mark (registry "small")
 *   public/images/logo-128.png      small logo + PNG favicon fallback
 *   public/images/icon-192.png      PWA icon
 *   public/images/icon-512.png      PWA icon (also maskable)
 *   public/apple-touch-icon.png     180×180 home-screen icon (opaque)
 *   public/favicon.ico              16 / 32 / 48 px multi-size fallback
 *
 * Requires `sharp` (already a dev dependency of this project).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2];

if (!src) {
  console.error('Usage: node scripts/make-icons.mjs path/to/logo.png');
  process.exit(1);
}
if (!fs.existsSync(src)) {
  console.error(`File not found: ${src}`);
  process.exit(1);
}

const outImages = path.join(root, 'public', 'images');
const outPublic = path.join(root, 'public');
fs.mkdirSync(outImages, { recursive: true });

/** Centre-cropped square of the source at the requested size. */
async function square(size) {
  return sharp(src)
    .rotate()
    .resize(size, size, { fit: 'cover', position: 'centre' })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** Build a multi-size .ico that embeds PNG frames (supported everywhere modern). */
function buildIco(frames) {
  const count = frames.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type 1 = icon
  header.writeUInt16LE(count, 4);

  const entries = [];
  let offset = 6 + count * 16;
  for (const { size, data } of frames) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0); // width
    e.writeUInt8(size >= 256 ? 0 : size, 1); // height
    e.writeUInt8(0, 2); // palette colours
    e.writeUInt8(0, 3); // reserved
    e.writeUInt16LE(1, 4); // colour planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(data.length, 8); // image size
    e.writeUInt32LE(offset, 12); // offset
    entries.push(e);
    offset += data.length;
  }
  return Buffer.concat([header, ...entries, ...frames.map((f) => f.data)]);
}

const pngs = [
  [640, 'logo-640.png'],
  [280, 'logo-280.png'],
  [128, 'logo-128.png'],
  [192, 'icon-192.png'],
  [512, 'icon-512.png'],
];

for (const [size, name] of pngs) {
  const buf = await square(size);
  fs.writeFileSync(path.join(outImages, name), buf);
  console.log(`wrote public/images/${name}  (${size}×${size})`);
}

// Apple touch icon: 180×180, no alpha (iOS fills transparency with black).
const touch = await sharp(await square(180)).flatten({ background: '#041A31' }).png().toBuffer();
fs.writeFileSync(path.join(outPublic, 'apple-touch-icon.png'), touch);
console.log('wrote public/apple-touch-icon.png  (180×180)');

// favicon.ico: 16 / 32 / 48 frames.
const icoFrames = [];
for (const size of [16, 32, 48]) {
  icoFrames.push({ size, data: await square(size) });
}
fs.writeFileSync(path.join(outPublic, 'favicon.ico'), buildIco(icoFrames));
console.log('wrote public/favicon.ico  (16, 32, 48)');

console.log('\nDone. Run `npm run build` to publish the new icons.');
