import site from '../data/site.json';
import social from '../data/social-links.json';
import { resolveImageLarge } from './images';

const ORIGIN = (site.urls.canonicalBase || 'https://sadamjoban.github.io').replace(/\/+$/, '');

/** Absolute URL helper that understands the configured base path. */
export function abs(path: string, base = '/'): string {
  if (/^https?:/i.test(path)) return path;
  const b = base.endsWith('/') ? base : `${base}/`;
  const clean = path.replace(/^\/+/, '');
  return `${ORIGIN}${b}${clean}`;
}

export const personId = `${ORIGIN}/#person`;
export const websiteId = `${ORIGIN}/#website`;


type SocialLink = { name: string; url?: string | null; category?: string };
type SocialGroup = { links: SocialLink[] };

const PROFILE_CATEGORIES = new Set([
  'Professional Network',
  'Startup Network',
  'Code Hosting',
  'Developer Community',
  'AI Platform',
  'Developer Platform',
  'Learning Platform',
  'Cloud Platform',
  'Coding Practice',
  'Data Science',
  'Marketplace',
  'Scheduling',
  'Social Media',
  'Visual Discovery',
  'Community',
  'Knowledge Community',
  'Creative Portfolio',
  'Design Tool',
  'Writing',
]);

/** Absolute, de-duplicated profile URLs used for Person.sameAs. */
function socialLinksToStrings(): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const group of (social as { groups: SocialGroup[] }).groups) {
    for (const link of group.links) {
      if (!link.url || !/^https?:/i.test(link.url)) continue;
      if (PROFILE_CATEGORIES.has(link.category ?? '') === false) continue;
      // Strip query strings and trailing slashes so one profile is never listed twice.
      const clean = link.url.split('?')[0].replace(/\/+$/, '');
      if (seen.has(clean)) continue;
      seen.add(clean);
      out.push(clean);
    }
  }
  return out;
}

/** Public list of profile URLs, exported for <link rel="me"> and similar. */
export function sameAsList(): string[] {
  return socialLinksToStrings();
}

/** Core Person entity — reused across every page so search engines read one identity. */
export function personSchema(base = '/') {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personId,
    name: site.fullName,
    alternateName: [site.shortName, 'SadamHusen Joban', site.alias],
    givenName: 'Sadam Husen',
    familyName: 'Joban',
    jobTitle: [
      'Meta Ads Specialist',
      'Performance Marketer',
      'Digital Marketer',
      'AI Specialist',
    ],
    description: site.shortBio,
    url: abs('/', base),
    image: {
      '@type': 'ImageObject',
      url: abs(resolveImageLarge('portrait'), base),
      width: 640,
      height: 640,
      caption: `${site.fullName} — professional portrait`,
    },
    email: `mailto:${site.email}`,
    telephone: site.phone,
    knowsLanguage: ['English', 'Hindi', 'Gujarati'],
    address: {
      '@type': 'PostalAddress',
      addressLocality: site.location.city,
      addressRegion: site.location.region,
      addressCountry: site.location.countryCode,
    },
    areaServed: [
      { '@type': 'Country', name: 'India' },
      { '@type': 'Place', name: 'Gujarat, India' },
      { '@type': 'Place', name: 'Rajkot, Gujarat' },
      { '@type': 'Place', name: 'Ahmedabad, Gujarat' },
    ],
    homeLocation: {
      '@type': 'Place',
      name: `${site.location.city}, ${site.location.region}, ${site.location.country}`,
    },
    nationality: { '@type': 'Country', name: 'India' },
    knowsAbout: [
      'Meta Ads',
      'Facebook Advertising',
      'Instagram Advertising',
      'Performance Marketing',
      'Digital Marketing',
      'Social Media Marketing',
      'Lead Generation',
      'Conversion Rate Optimisation',
      'Prompt Engineering',
      'Generative AI',
      'AI Image Generation',
      'Google Apps Script',
      'Google Sheets Automation',
      'Business Process Automation',
      'Browser Automation',
      'AI-Assisted Web Development',
      'Google Analytics',
      'Campaign Measurement',
    ],
    hasOccupation: {
      '@type': 'Occupation',
      name: 'Digital Marketing & AI Specialist',
      occupationLocation: { '@type': 'Country', name: 'India' },
      skills: 'Meta Ads campaign management, performance marketing, AI content production, CRM and workflow automation',
    },
    worksFor: {
      '@type': 'Organization',
      name: site.currentRole.company,
      address: {
        '@type': 'PostalAddress',
        addressLocality: site.currentRole.location,
        addressCountry: 'IN',
      },
    },
    alumniOf: [
      {
        '@type': 'EducationalOrganization',
        name: 'National Institute of Open Schooling (NIOS)',
      },
      {
        '@type': 'EducationalOrganization',
        name: 'Gujarat Secondary and Higher Secondary Education Board',
      },
    ],
    hasCredential: [
      {
        '@type': 'EducationalOccupationalCredential',
        name: 'CCC — Certificate Course on Computer Concept',
        credentialCategory: 'Certificate',
        recognizedBy: {
          '@type': 'Organization',
          name: 'Jadeshwar Institute Information Technology Pvt. Ltd.',
        },
      },
    ],
    /* sameAs is derived from social-links.json so adding a profile in one
       place updates the structured data everywhere. Only absolute, unique,
       profile-style URLs are included (documents and drive folders are not
       identity profiles). */
    sameAs: socialLinksToStrings(),
  };
}

export function websiteSchema(base = '/') {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': websiteId,
    url: abs('/', base),
    name: `${site.fullName} — Official Website`,
    description: site.seo.defaultDescription,
    inLanguage: 'en',
    publisher: { '@id': personId },
    author: { '@id': personId },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[], base = '/') {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: abs(item.path, base),
    })),
  };
}

export function profilePageSchema(path: string, base = '/') {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: { '@id': personId },
    url: abs(path, base),
    dateModified: new Date().toISOString().split('T')[0],
    about: { '@id': personId },
  };
}

export function articleSchema(opts: {
  title: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified?: string;
  image?: string;
  imageAlt?: string;
  base?: string;
  wordCount?: number;
  keywords?: string[];
  section?: string;
}) {
  const {
    title,
    description,
    path,
    datePublished,
    dateModified,
    image,
    imageAlt,
    base = '/',
    wordCount,
    keywords,
    section,
  } = opts;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    mainEntityOfPage: { '@type': 'WebPage', '@id': abs(path, base) },
    url: abs(path, base),
    author: { '@id': personId },
    publisher: { '@id': personId },
    datePublished,
    dateModified: dateModified ?? datePublished,
    inLanguage: 'en-IN',
    isPartOf: { '@id': websiteId },
    ...(section ? { articleSection: section } : {}),
    ...(keywords && keywords.length ? { keywords: keywords.join(', ') } : {}),
    ...(wordCount ? { wordCount } : {}),
    ...(image
      ? {
          image: {
            '@type': 'ImageObject',
            url: abs(resolveImageLarge(image), base),
            ...(imageAlt ? { caption: imageAlt } : {}),
          },
        }
      : {}),
  };
}

export function serviceSchema(opts: { name: string; description: string; path: string; base?: string }) {
  const { name, description, path, base = '/' } = opts;
  const url = abs(path, base);
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url}#service`,
    name,
    description,
    serviceType: name,
    provider: { '@id': personId },
    areaServed: [
      { '@type': 'Country', name: 'India' },
      { '@type': 'Place', name: 'Worldwide (remote)' },
    ],
    availableChannel: {
      '@type': 'ServiceChannel',
      serviceUrl: abs('/contact/', base),
      servicePhone: site.phone,
    },
    url,
  };
}

export function faqSchema(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

export function collectionPageSchema(opts: {
  name: string;
  description: string;
  path: string;
  base?: string;
  /** Optional list of URLs shown on the page, for ItemList-style discovery. */
  items?: { name: string; url: string }[];
}) {
  const { name, description, path, base = '/', items } = opts;
  const url = abs(path, base);
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#collection`,
    name,
    description,
    url,
    isPartOf: { '@id': websiteId },
    about: { '@id': personId },
    ...(items && items.length
      ? {
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: items.length,
            itemListElement: items.map((it, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: it.name,
              url: it.url,
            })),
          },
        }
      : {}),
  };
}
