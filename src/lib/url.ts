/**
 * URL helpers — every internal link on the site goes through `url()` so the
 * site keeps working when it is deployed to a sub-path on GitHub Pages
 * (for example https://sadamjoban.github.io/sadam-joban-website/).
 */
const RAW_BASE = import.meta.env.BASE_URL || '/';

/** Normalised base path, always starting and ending with a slash. */
export const BASE: string = RAW_BASE.endsWith('/') ? RAW_BASE : `${RAW_BASE}/`;

/** Build an internal href from a root-relative path. */
export function url(path = '/'): string {
  if (!path) return BASE;
  if (/^(https?:|mailto:|tel:|#)/i.test(path)) return path;
  const clean = path.replace(/^\/+/, '');
  return `${BASE}${clean}`;
}

/** Build an absolute URL (used for canonical tags, Open Graph and schema). */
export function absoluteUrl(path = '/', site: URL | string = 'https://sadamjoban.github.io'): string {
  const origin = typeof site === 'string' ? site.replace(/\/+$/, '') : site.origin;
  const rel = url(path);
  return `${origin}${rel.startsWith('/') ? rel : `/${rel}`}`;
}

/** True when the given path is the current page (ignores trailing slashes). */
export function isActive(current: string, target: string): boolean {
  const a = current.replace(/\/+$/, '') || '/';
  const b = target.replace(/\/+$/, '') || '/';
  if (b === '/') return a === '/' || a === BASE.replace(/\/+$/, '');
  return a === b || a === `${BASE.replace(/\/+$/, '')}${b}` || a.endsWith(b);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function isoDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString().split('T')[0] as string;
}
