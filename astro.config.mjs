// @ts-check
import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import path from 'node:path';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

/**
 * Deployment configuration
 * ---------------------------------------------------------------------------
 * SITE_URL  — production origin, no trailing slash.
 * BASE_PATH — sub-path the site is served from.
 *             Project repo  (github.com/SadamJoban/<repo>) : '/<repo>'
 *             User site     (github.com/SadamJoban/SadamJoban.github.io) : '/'
 * The GitHub Actions workflow sets BASE_PATH automatically from the repo name.
 */
const SITE_URL = process.env.SITE_URL || 'https://sadamjoban.github.io';
const BASE_PATH = process.env.BASE_PATH || '/';

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: 'ignore',
  output: 'static',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/404'),
      changefreq: 'monthly',
      priority: 0.7,
      // Per-route priority: the homepage and the two strongest service pages
      // lead, the legal pages trail. For articles, `lastmod` comes from the
      // article's own publish/updated date so the sitemap reflects when the
      // content actually changed rather than when the site was last built.
      serialize(item) {
        const url = item.url;
        const now = new Date().toISOString();
        /**
         * @param {number} priority
         * @param {'weekly'|'monthly'|'yearly'} [changefreq]
         * @param {string} [lastmod]
         */
        const make = (priority, changefreq = 'monthly', lastmod = now) =>
          /** @type {import('@astrojs/sitemap').SitemapItem} */ ({
            ...item,
            priority,
            changefreq,
            lastmod,
          });

        // Article routes: read frontmatter date from the source MDX file.
        const article = url.match(/\/insights\/([a-z0-9-]+)\/$/);
        if (article) {
          let lastmod = now;
          try {
            const src = fs.readFileSync(
              path.join(process.cwd(), 'src', 'content', 'insights', `${article[1]}.mdx`),
              'utf8'
            );
            const m = src.match(/^(?:updatedDate|publishDate):\s*(\d{4}-\d{2}-\d{2})/m);
            if (m) lastmod = new Date(`${m[1]}T00:00:00Z`).toISOString();
          } catch {
            /* keep build date */
          }
          return make(0.7, 'monthly', lastmod);
        }

        /* Static pages: use the source .astro file's modification time as
           lastmod so editing a page moves its date without touching others. */
        const routeIsHome = url === `${SITE_URL}${BASE_PATH}` || url.endsWith('.github.io/') || /\/$/.test(url.replace(SITE_URL, '')) && url.replace(SITE_URL, '') === BASE_PATH;
        const slug = routeIsHome ? 'index' : url.replace(SITE_URL, '').replace(BASE_PATH, '').replace(/\/$/, '');
        let lastmod = now;
        try {
          const candidate = path.join(process.cwd(), 'src', 'pages', `${slug}.astro`);
          if (fs.existsSync(candidate)) lastmod = fs.statSync(candidate).mtime.toISOString();
        } catch {
          /* keep build date */
        }

        if (routeIsHome) return make(1.0, 'weekly', lastmod);
        if (/\/(meta-ads|performance-marketing)\/$/.test(url)) return make(0.9);
        if (/\/(digital-marketing|ai-specialist)\/$/.test(url)) return make(0.85);
        if (/\/(about|portfolio|experience|skills|digital-presence)\/$/.test(url)) return make(0.8);
        if (/\/insights\/$/.test(url)) return make(0.78, 'weekly');
        if (/\/contact\/$/.test(url)) return make(0.75);
        if (/\/(faq|brand|sitemap)\/$/.test(url)) return make(0.6);
        if (/\/(privacy-policy|terms|disclaimer)\/$/.test(url)) return make(0.2, 'yearly');
        return make(0.5);
      },
    }),
  ],
  server: {
    // Accept any host header so the sandbox preview URL works during development.
    // Purely a dev/preview setting — it does not affect the static build.
    allowedHosts: true,
  },
  vite: {
    plugins: [/** @type {any} */ (tailwindcss())],
  },
});
