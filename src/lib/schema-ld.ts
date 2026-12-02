import type { Crumb } from '@/components/Breadcrumbs.astro';

const SITE_URL = 'https://pixelfreetools.top';

/**
 * Serializes JSON-LD for embedding inside a <script> element.
 * Escaping `<`, `>`, and `&` prevents a `</script>` sequence in content
 * from closing the tag early.
 */
export function serializeJsonLd(value: unknown): string {
  const json = JSON.stringify(value);
  if (json === undefined) return 'null';
  return json
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function breadcrumbSchema(items: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: `${SITE_URL}${item.href}` } : {}),
    })),
  };
}

export function faqSchema(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function articleSchema(params: {
  headline: string;
  description: string;
  url: string;
  dateModified: string;
  aboutTerm: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: params.headline,
    description: params.description,
    url: `${SITE_URL}${params.url}`,
    mainEntityOfPage: `${SITE_URL}${params.url}`,
    datePublished: '2026-12-01',
    dateModified: params.dateModified,
    about: {
      '@type': 'Thing',
      name: params.aboutTerm,
    },
    publisher: {
      '@type': 'Organization',
      name: 'PixelFreeTools',
      url: SITE_URL,
    },
  };
}

export function definedTermSchema(params: {
  term: string;
  description: string;
  url: string;
  hubUrl: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTerm',
    name: params.term,
    description: params.description,
    url: `${SITE_URL}${params.url}`,
    inDefinedTermSet: `${SITE_URL}${params.hubUrl}`,
  };
}

export function howToSchema(params: {
  name: string;
  description: string;
  url: string;
  steps: { name: string; text: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: params.name,
    description: params.description,
    url: `${SITE_URL}${params.url}`,
    step: params.steps.map((step, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: step.name,
      text: step.text,
    })),
  };
}

export function collectionPageSchema(params: {
  name: string;
  description: string;
  url: string;
  items: { name: string; url: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: params.name,
    description: params.description,
    url: `${SITE_URL}${params.url}`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: params.items.map((item, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        url: `${SITE_URL}${item.url}`,
      })),
    },
  };
}

export function webAppSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'PixelFreeTools Pixel Art Scaler',
    url: SITE_URL,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Any modern web browser',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description:
      'Free online pixel art scaler using Nearest-Neighbor, Scale2x (EPX), Scale3x, and Eagle 2x locally in browser memory with zero server uploads.',
    featureList: [
      'Nearest-Neighbor integer scaling (2x to 16x and custom dimensions)',
      'Scale2x (EPX) edge-preserving scaling (2x, 4x, 8x)',
      'Scale3x edge-preserving scaling (3x, 9x)',
      'Eagle 2x corner smoothing (2x, 4x)',
      'Interactive before and after comparison slider',
      'Lossless PNG and WebP export with alpha preservation',
    ],
  };
}
