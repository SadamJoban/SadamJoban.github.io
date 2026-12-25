# Sadam Husen Joban — Personal Brand Authority Website

A static, multi-page personal branding website for **Sadam Husen Joban** (Meta Ads Specialist · Performance Marketer · Digital Marketer · AI Specialist), built with **Astro 5 + TypeScript** and deployed to **GitHub Pages** through GitHub Actions.

No backend, no database, no runtime API calls: the site is pre-rendered to plain HTML, one small inline JavaScript island, and self-hosted assets.

---

## What is in this repository

```
.
├── .github/workflows/deploy.yml   GitHub Pages build + deploy pipeline
├── astro.config.mjs               Site config, sitemap integration, SITE_URL / BASE_PATH
├── package.json                   Scripts and pinned dependencies
├── tsconfig.json                  Strict TypeScript config
├── public/                        Files copied to the site root as-is
│   ├── favicon.svg                Vector favicon (modern browsers)
│   ├── favicon.ico                Fallback icon, 16/32/48 px (all browsers)
│   ├── apple-touch-icon.png       180×180 home-screen icon (iOS)
│   ├── site.webmanifest
│   ├── .nojekyll                  Stops GitHub Pages from running Jekyll
│   └── images/                    Portrait derivatives, graded WebP scene images, OG card,
│                                  logo-{640,280,128,48}.png, icon-{192,512}.png
└── src/
    ├── assets/                    Source portrait, self-hosted woff2 fonts (imported by Vite)
    ├── components/                Header, Footer, Seo, Icon, SectionHead, PortraitStage,
    │                              CtaBand, ServiceCard, InsightCard, Faq, PageHero,
    │                              FeatureGrid, ProcessSteps, LegalPage
    ├── content.config.ts          Insights collection schema (MDX)
    ├── content/insights/          The articles themselves (MDX, 7 published)
    ├── data/                      All editable copy and structured facts (JSON)
    │   ├── site.json              Name, roles, contact, tagline, navigation labels
    │   ├── navigation.json        Header / footer / mobile menus
    │   ├── social-links.json      Every profile URL, grouped by category
    │   ├── experience.json        Roles, education, timeline
    │   ├── services.json          Service and expertise definitions
    │   ├── skills.json            Skill groups and tool stack
    │   ├── projects.json          Portfolio / case-study entries
    │   └── faq.json               Questions and answers
    ├── icons/                     78 brand marks + 50 UI icons (inline SVG, no icon font)
    ├── layouts/BaseLayout.astro   Document shell, meta, pre-paint script, JS islands
    ├── lib/url.ts, lib/schema.ts  Base-path-safe URLs and JSON-LD builders
    ├── pages/                     26 routes (see the route map below)
    └── styles/global.css          Design tokens, @layer utilities, reveal/motion rules
```

### Route map

| Route | Page |
|---|---|
| `/` | Home |
| `/about/` | About |
| `/meta-ads/` | Meta Ads |
| `/performance-marketing/` | Performance Marketing |
| `/digital-marketing/` | Digital Marketing |
| `/ai-specialist/` | AI Specialist |
| `/portfolio/` | Portfolio & case studies |
| `/skills/` | Skills & Expertise |
| `/experience/` | Experience & education |
| `/digital-presence/` | Digital Presence (all profiles) |
| `/insights/` and `/insights/<slug>/` | Articles index + article pages |
| `/insights/rss.xml` | RSS feed |
| `/contact/` | Contact |
| `/faq/` | Professional FAQ |
| `/brand/` | Brand & Identity |
| `/privacy-policy/`, `/terms/`, `/disclaimer/` | Legal |
| `/sitemap/` | Human-readable sitemap |
| `/robots.txt`, `/sitemap-index.xml` | Generated for crawlers |
| `/404/` | Not-found page |

---

## Requirements

- **Node.js 22** (pinned in `.nvmrc`; the workflow uses Node 22)
- npm 10+

## Install and run locally

```bash
npm install          # install dependencies
npm run dev          # dev server on http://localhost:4321
npm run build        # astro check (types) + astro build
npm run build:fast   # astro build only, skips the type check
npm run preview      # serve the built dist/ folder locally
npm run check        # astro check only
```

`npm run build` writes the finished static site to `dist/`.

### Sandbox note (not relevant on your own machine)

If `npx astro build` fails with something like `ENOTDIR` / `EEXIST` about `~/.config`, set a writable config dir and disable telemetry for the command:

```bash
ASTRO_TELEMETRY_DISABLED=1 XDG_CONFIG_HOME=/tmp/.config npx astro build
```

This only happens in containers where `~/.config` is a file rather than a directory.

### Previewing on another host

`astro.config.mjs` sets `server: { allowedHosts: true }` so the preview server accepts any `Host` header (needed for sandbox/tunnel URLs). It affects only `dev` / `preview`; the static build is unchanged. If you prefer a strict allowlist, replace `true` with your host name.

---

## Publishing to GitHub Pages

1. **Create a GitHub repository** (for example `sadam-joban-website`) and push this code to the `main` branch:

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<your-user>/<repo>.git
   git push -u origin main
   ```

   Commit `package-lock.json` — the workflow runs `npm ci`, which requires it.

2. **Turn on Pages**: repository → **Settings → Pages → Build and deployment → Source: GitHub Actions**.

3. **Push again** (or run the workflow from the **Actions** tab → *Deploy to GitHub Pages* → *Run workflow*). The pipeline installs with `npm ci`, builds, and publishes `dist/`.

### How the base path is decided

`.github/workflows/deploy.yml` derives both values from the repository name, so nothing needs editing per repo:

| Repository name | `BASE_PATH` | `SITE_URL` | Site address |
|---|---|---|---|
| `<user>.github.io` | `/` | `https://<user>.github.io` | `https://<user>.github.io/` |
| anything else, e.g. `sadam-joban-website` | `/sadam-joban-website/` | `https://<user>.github.io` | `https://<user>.github.io/sadam-joban-website/` |

Every internal link, asset path, canonical URL, sitemap entry and JSON-LD URL runs through `src/lib/url.ts`, so the site works from the domain root and from a sub-path without changes.

### Custom domain

To serve from `https://sadamjoban.com` instead:

1. Add a file `public/CNAME` containing `sadamjoban.com`.
2. In the workflow, set `site_url=https://sadamjoban.com` and `base_path=/` (or just set `SITE_URL` and `BASE_PATH` in the Build step).
3. Point the domain's DNS at GitHub Pages and enable HTTPS in **Settings → Pages**.

You can also override the build settings locally:

```bash
SITE_URL=https://example.com BASE_PATH=/ npm run build
```

---

## Editing content

Everything a non-developer would want to change lives in `src/data/` as plain JSON, or in `src/content/insights/` as MDX.

| To change… | Edit |
|---|---|
| Name, roles, tagline, phone, email, location | `src/data/site.json` |
| Header, footer and mobile menu links | `src/data/navigation.json` |
| Any social/public profile URL | `src/data/social-links.json` |
| Jobs, timeline, education, grades | `src/data/experience.json` |
| Service descriptions and expertise pages | `src/data/services.json` |
| Skills and tool stack | `src/data/skills.json` |
| Portfolio / case-study entries | `src/data/projects.json` |
| FAQ questions and answers | `src/data/faq.json` |
| An article | add or edit `src/content/insights/<slug>.mdx` |
| The header / footer logo | `src/data/images.json` → the `"logo"` entry |
| The favicon and app icons | `public/favicon.svg`, `public/favicon.ico`, `public/apple-touch-icon.png`, `public/images/icon-*.png` |

### Swapping any image on the site

Every picture on the site comes from one registry: `src/data/images.json`.
Nothing in the code points at an image file directly, so you never have to hunt
through pages.

**The quick way — one command per image:**

```bash
npm run image logo      path/to/your-logo.png     # header, footer, brand page, favicon
npm run image portrait  path/to/your-photo.jpg    # homepage hero, about page, article bylines
npm run image og        path/to/social-card.png   # the share preview on WhatsApp / Google / LinkedIn
npm run image social-ads path/to/picture.jpg      # Meta Ads page + related cards
```

The command reads the key's target sizes from the registry, centre-crops your
file to the right shape and writes every size it needs. It never upscales, and
it keeps the existing filenames, so nothing else in the project changes. Then
run `npm run build`.

**Which key is which picture:**

| Key | Where it appears |
|---|---|
| `logo` | Header mark, footer mark, brand page monogram, favicon and app icons |
| `portrait` | Homepage hero portrait, about page, article author box, `apple-touch-icon` fallback |
| `og` | Default share preview (og:image) for pages with no picture of their own |
| `social-ads` | Meta Ads page hero, Meta Ads card in projects, services |
| `growth-chart` | Meta Ads "why it matters" figure |
| `performance-analytics` | Performance Marketing page hero |
| `digital-marketing` | Digital Marketing page hero |
| `ai-network` | Homepage AI section figure, AI Specialist page hero |
| `automation-code` | Portfolio hero and case-study cards |
| `python-automation` | Automation project cards |
| `insights-network` | Digital Presence page hero, one article image |

**The manual way:** open `src/data/images.json`, find the key, and replace the
file in `public/images/` that it names — or change the path to a new file, or to
a full `https://` URL.

```json
"ai-network": {
  "small": "/images/ai-network-800.webp",
  "large": "/images/ai-network-1400.webp",
  "alt": "Abstract network of connected nodes representing applied AI workflows",
  "width": 800,
  "height": 500
}
```

`alt` is the description screen readers and search engines read — update it
whenever you change the picture.

**Logos and favicons:** `npm run icons path/to/your-logo.png` (or
`node scripts/make-icons.mjs …`) rebuilds every icon file from one square
source: `logo-640/280/128.png`, `icon-192/512.png`, `apple-touch-icon.png`,
`favicon.ico` and `favicon.svg` stays as the vector fallback.

### Adding an article

Create `src/content/insights/my-article.mdx`:

```mdx
---
title: 'How to structure a Meta Ads account for lead generation'
description: 'A one-sentence summary that becomes the meta description and card text.'
publishDate: 2026-01-20
category: 'Meta Ads'
tags: ['Meta Ads', 'Lead generation']
readingTime: '6 min read'
featured: false
draft: false
---

Opening paragraph…

## A heading

Body copy…
```

`src/content.config.ts` validates the frontmatter at build time; a missing or malformed field stops the build with a clear message rather than shipping a broken page. `category` must be one of `Meta Ads`, `Performance Marketing`, `Digital Marketing`, `AI Tools`, `Automation`, `Career`. Set `draft: true` to keep an article out of the index, the feed and the sitemap while you work on it.

### Adding a profile

The file is an object with a `note` and a `groups` array. Append an entry to the `links` array of the category it belongs to:

```json
{
  "name": "Platform",
  "url": "https://www.example.com/profile",
  "icon": "platform",
  "handle": "@handle",
  "description": "Short description",
  "category": "Category label",
  "featured": false
}
```

`icon` refers to a file in `src/icons/`; an unknown name falls back to the neutral gold-diamond mark. `featured: true` promotes the link to the highlighted row at the top of the page.

Only add URLs that actually exist — the Digital Presence page renders exactly what is in that file, and nothing is generated or guessed.

### Empty fields

Some values that are useful to show but were not documented are present in the JSON as empty strings or empty arrays. Leaving them empty hides that row or chip cleanly; filling them in publishes it. Nothing on the site invents experience, clients, results, awards or certifications.

---

## Design system

Tokens are defined once in `src/styles/global.css` and referenced everywhere else.

| Token | Value | Use |
|---|---|---|
| `--color-ink` | `#041A31` | Primary navy text / dark surfaces |
| `--color-ink-deep` | `#02101F` | Deepest background |
| `--color-navy-soft` | `#0A2947` | Alternate dark panel |
| `--color-gold` | `#C08A3E` | Brand gold, rules, accents |
| `--color-gold-bright` | `#E8B268` | Gold on dark surfaces |
| `--color-gold-pale` | `#F3D9AE` | Highlights on dark |
| `--gold-ink` | `#8A5D22` | Gold for text on light paper (AA-safe) |
| `--color-paper` | `#F7F4EE` | Page background (light theme) |
| `--color-paper-warm` | `#EFE9DD` | Alternate light section |
| `--color-slate` | `#5D6B7A` | Body / muted text |

- **Display type**: Instrument Serif (roman + italic), self-hosted.
- **Body type**: Plus Jakarta Sans (variable), self-hosted.
- **Themes**: light is the default; the header toggle switches to dark and stores the choice in `localStorage` under `shj-theme`. A pre-paint inline script applies the stored theme before first paint, so there is no flash. The whole palette is re-mapped by `[data-theme='dark']` in `global.css`.
- **Motion**: reveal-on-scroll, line-mask headlines, staggered cards, count-ups and parallax are all driven by one `IntersectionObserver` plus a `requestAnimationFrame` fallback sweep in `BaseLayout.astro`. Hidden states are scoped under `html.js`, so with JavaScript disabled every element is visible; `prefers-reduced-motion: reduce` also forces everything visible and disables transitions.
- **Icons**: inline SVG from `src/icons/` via `Icon.astro` — no icon font, no network request.

The full brand reference (palette swatches, type scale, mark, voice rules, name conventions) is published as a page at `/brand/`.

---

## SEO and structured data

- Per-page `<title>` and meta description, each unique; canonical link on every page.
- Open Graph and Twitter card tags, with a 1200×630 `images/og-default.jpg`.
- JSON-LD: `Person`, `WebSite`, `ProfilePage`, `BreadcrumbList`, `Service`, `FAQPage`, `CollectionPage`, `Article` — generated from `src/lib/schema.ts`.
- `@astrojs/sitemap` emits `sitemap-index.xml` (the `/404` route is filtered out), and `src/pages/robots.txt.ts` emits `robots.txt` pointing at it.
- RSS feed at `/insights/rss.xml`.
- Semantic landmarks (`header`, `nav`, `main`, `section`, `article`, `footer`), one `h1` per page, visible breadcrumbs that mirror the `BreadcrumbList`.
- The canonical spelling **"Sadam Husen Joban"** is used consistently in titles, headings, schema and copy.

## Accessibility notes

- Skip link to `#main`, focus-visible outlines on every interactive element.
- Header and footer navigation are real `<nav>` regions with labels; the mobile menu button drives `aria-expanded` and closes on `Escape`.
- The theme toggle reports state through `aria-pressed`.
- Decorative layers (grid, glow, grain) are `aria-hidden`.
- Text meets WCAG AA contrast in both themes; gold-on-paper labels use the darkened `--gold-ink` token.

## Browser support

Evergreen Chrome, Edge, Firefox and Safari. The JavaScript island uses `IntersectionObserver`, `requestAnimationFrame`, `matchMedia`, `localStorage` and `color-mix()`, all guarded or gracefully degrading.

## License and content

Site code and copy are the property of Sadam Husen Joban. The portrait photograph is a real photograph supplied by him and is used only in the circular brand frame; no generated or substitute person is used anywhere on the site. Fonts (Instrument Serif, Plus Jakarta Sans) are licensed under the SIL Open Font License. Scene images in `public/images/` are free-licence stock photographs.
