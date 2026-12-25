import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Insights collection
 * ---------------------------------------------------------------------------
 * Articles live in src/content/insights/*.mdx and are written in normal
 * Markdown/MDX. Add a new file with the frontmatter fields below and the
 * article appears on /insights/ and at /insights/<file-slug>/ automatically.
 */
const insights = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/insights' }),
  schema: z.object({
    title: z.string(),
    /** Optional shorter headline used in the <title> tag and search results.
        Falls back to `title` when empty. Keep it under ~52 characters. */
    seoTitle: z.string().optional(),
    description: z.string(),
    publishDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum([
      'Meta Ads',
      'Performance Marketing',
      'Digital Marketing',
      'AI Tools',
      'Automation',
      'Career',
    ]),
    tags: z.array(z.string()).default([]),
    readingTime: z.string().optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
  }),
});

export const collections = { insights };
