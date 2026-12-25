import type { APIRoute } from 'astro';
import site from '../data/site.json';

/**
 * robots.txt — generated at build time so the sitemap URL and base path are
 * always correct, whether the site is served from a domain root or a
 * GitHub Pages sub-path.
 *
 * Crawler policy:
 *  - Search engines (Googlebot, Bingbot and friends) are allowed everywhere.
 *  - AI/LLM crawlers are allowed on public pages; the point of this site is
 *    that the facts about this person are retrievable and accurate.
 *  - Nothing here blocks CSS, JS or image assets, which crawlers need for
 *    rendering and for image search.
 */
export const GET: APIRoute = ({ site: astroSite }) => {
  const origin = (astroSite?.origin ?? site.urls.canonicalBase).replace(/\/+$/, '');
  const base = import.meta.env.BASE_URL || '/';

  const body = `# robots.txt — ${site.fullName}
# ${site.tagline}

User-agent: *
Allow: /

# AI / answer-engine crawlers — public professional information, allowed.
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-Web
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: CCBot
Allow: /

User-agent: Bingbot
Allow: /

Sitemap: ${origin}${base}sitemap-index.xml
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
