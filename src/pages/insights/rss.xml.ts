import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import site from '../../data/site.json';
import { resolveImageLarge } from '../../lib/images';

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site: astroSite }) => {
  const origin = (astroSite?.origin ?? site.urls.canonicalBase).replace(/\/+$/, '');
  const base = import.meta.env.BASE_URL || '/';
  const articles = (await getCollection('insights', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.publishDate.valueOf() - a.data.publishDate.valueOf(),
  );

  const items = articles
    .map((a) => {
      const link = `${origin}${base}insights/${a.id}/`;
      const image = `${origin}${base}${resolveImageLarge(a.data.image).replace(/^\/+/, '')}`;
      // Category first, then the remaining tags without repeating it.
      const cats = [a.data.category, ...(a.data.tags ?? []).filter((t) => t !== a.data.category)];
      const tags = cats.map((t) => `\n      <category>${escape(t)}</category>`).join('');
      return `    <item>
      <title>${escape(a.data.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${escape(a.data.description)}</description>
      <pubDate>${a.data.publishDate.toUTCString()}</pubDate>${tags}
      <enclosure url="${image}" type="image/webp" length="0" />
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(site.fullName)} — Insights</title>
    <link>${origin}${base}insights/</link>
    <description>Practical writing on Meta advertising, performance marketing, digital marketing, AI tools and automation by ${escape(site.fullName)}.</description>
    <language>en-in</language>
    <atom:link href="${origin}${base}insights/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
