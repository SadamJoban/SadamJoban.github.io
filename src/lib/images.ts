/**
 * Image resolution helpers
 * ---------------------------------------------------------------------------
 * Every image on the site is described in src/data/images.json under a short
 * logical key ("social-ads", "portrait", "og" …). Nothing in the markup or in
 * the other data files hard-codes a file path, so swapping a picture is a
 * one-line edit in that registry.
 *
 * `resolveImage()` accepts either
 *   - a registry key            → "social-ads"
 *   - a bare file path          → "/images/social-ads-800.webp"
 *   - an absolute URL           → "https://…"
 * and always returns { small, large, alt } with the correct base path applied.
 */
import registry from '../data/images.json';
import { url } from './url';

type Entry = { small?: string; large?: string; tiny?: string; alt?: string; width?: number; height?: number };
const REGISTRY = registry as Record<string, Entry | string>;

export interface ResolvedImage {
  small: string;
  large: string;
  alt: string;
  width?: number;
  height?: number;
}

const isAbsolute = (p: string) => /^https?:\/\//i.test(p);

/** Apply the deploy base path to a root-relative asset, leave URLs alone. */
function toSrc(p: string | undefined, fallback: string): string {
  if (!p) return url(fallback);
  return isAbsolute(p) ? p : url(p);
}

export function resolveImage(keyOrPath: string | undefined | null, altOverride?: string): ResolvedImage {
  const fallback: ResolvedImage = {
    small: url('/images/insights-network-800.webp'),
    large: url('/images/insights-network-1400.webp'),
    alt: altOverride ?? '',
  };
  if (!keyOrPath) return fallback;

  // Absolute URL: use as-is for both sizes.
  if (isAbsolute(keyOrPath)) {
    return { small: keyOrPath, large: keyOrPath, alt: altOverride ?? '' };
  }

  // Registry key (no slash, no extension).
  const entry = REGISTRY[keyOrPath] as Entry | undefined;
  if (entry && typeof entry === 'object') {
    return {
      small: toSrc(entry.small ?? entry.large, '/images/insights-network-800.webp'),
      large: toSrc(entry.large ?? entry.small, '/images/insights-network-1400.webp'),
      alt: altOverride ?? entry.alt ?? '',
      width: entry.width,
      height: entry.height,
    };
  }

  // Bare path.
  return { small: url(keyOrPath), large: url(keyOrPath), alt: altOverride ?? '' };
}

/** The large variant only — for og:image, JSON-LD and other single-URL uses. */
export function resolveImageLarge(keyOrPath: string | undefined | null): string {
  return resolveImage(keyOrPath).large;
}

/** The alt text stored in the registry for a key (empty when unknown). */
export function imageAlt(key: string): string {
  const entry = REGISTRY[key] as Entry | undefined;
  return (entry && typeof entry === 'object' && entry.alt) || '';
}

/**
 * Normalise the "image" field of a data record (projects, services, articles)
 * so a record may hold a registry key, a path, or nothing at all.
 */
export function dataImage(value: string | undefined | null, altFallback = ''): ResolvedImage {
  const r = resolveImage(value, altFallback);
  return { ...r, alt: r.alt || altFallback };
}
