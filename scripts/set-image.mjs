/**
 * Replace any image on the whole site with your own file.
 * ---------------------------------------------------------------------------
 * Usage:
 *   node scripts/set-image.mjs <image-key> <path-to-your-image>
 *
 * Examples:
 *   node scripts/set-image.mjs logo      ~/Downloads/my-logo.png
 *   node scripts/set-image.mjs portrait  ~/Downloads/my-photo.jpg
 *   node scripts/set-image.mjs og        ~/Downloads/social-card.png
 *   node scripts/set-image.mjs social-ads ~/Pictures/phone.jpg
 *
 * What it does
 *   1. Reads src/data/images.json and finds the entry for <image-key>.
 *   2. Writes a resized + optimised WebP/PNG for every size that key uses
 *      (small, large, tiny) into public/images/.
 *   3. Keeps the existing filenames, so nothing else in the project changes.
 *
 * The image is centre-cropped to the aspect ratio the key expects, so an
 * off-shape photo still fills its frame without stretching.
 *
 * Run `npm run build` afterwards.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const registryPath = path.join(root, 'src', 'data', 'images.json');

const [key, src] = process.argv.slice(2);

if (!key || !src) {
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  const keys = Object.keys(registry).filter((k) => !k.startsWith('_'));
  console.error('Usage: node scripts/set-image.mjs <image-key> <path-to-your-image>\n');
  console.error('Available keys:\n  ' + keys.join('\n  '));
  process.exit(1);
}

const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
const entry = registry[key];

if (!entry || typeof entry !== 'object') {
  console.error(`Unknown image key: "${key}"`);
  console.error('Run the command with no arguments to list the valid keys.');
  process.exit(1);
}
if (!fs.existsSync(src)) {
  console.error(`File not found: ${src}`);
  process.exit(1);
}

/** Target aspect ratio for this key, e.g. 800×500 → 1.6. */
const ratio = entry.width && entry.height ? entry.width / entry.height : 1;

const TARGET_WIDTHS = { small: 800, large: 1400, tiny: 280 };

/* Never upscale: if the supplied file is smaller than the target width, keep
   the source width (and derive the height from the same aspect ratio). */
const meta = await sharp(src).metadata();
const srcWidth = meta.width ?? 0;

for (const variant of ['tiny', 'small', 'large']) {
  const rel = entry[variant];
  if (!rel || /^https?:/i.test(rel)) continue; // skip unused or remote paths

  const dest = path.join(root, 'public', rel.replace(/^\/+/, ''));
  fs.mkdirSync(path.dirname(dest), { recursive: true });

  /* Prefer the width encoded in the destination filename (logo-280.png → 280,
     growth-chart-800.webp → 800) so the pixels always match the name. */
  const nameW = (rel.match(/(\d+)\.(?:png|webp|jpe?g)$/i) || [])[1];
  const target = nameW ? Number(nameW) : TARGET_WIDTHS[variant] ?? 800;
  const width = srcWidth ? Math.min(target, srcWidth) : target;
  const height = Math.round(width / ratio);
  const isPng = dest.toLowerCase().endsWith('.png');

  const pipeline = sharp(src)
    .rotate()
    .resize(width, height, { fit: 'cover', position: 'centre' });

  if (isPng) await pipeline.png({ compressionLevel: 9 }).toFile(dest);
  else await pipeline.webp({ quality: 82 }).toFile(dest);

  console.log(`✓ ${key}.${variant} → public${rel}  (${width}×${height})`);
}

console.log('\nDone. Run `npm run build` to see the change on the site.');
