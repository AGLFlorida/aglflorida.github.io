/**
 * Schema.org JSON-LD structured data generation utilities
 * These functions generate schema markup for SEO and GEO (Generative Engine Optimization)
 */

export interface PersonSchema {
  '@context': string;
  '@type': 'Person';
  name: string;
  url: string;
  jobTitle?: string;
  worksFor?: {
    '@type': 'Organization';
    name: string;
    url: string;
  };
  sameAs?: string[];
  description?: string;
}

export interface ArticleSchema {
  '@context': string;
  '@type': 'BlogPosting';
  headline: string;
  description?: string;
  image?: string[];
  datePublished: string;
  dateModified?: string;
  author: {
    '@type': 'Person';
    name: string;
    url: string;
  };
  publisher: {
    '@type': 'Organization';
    name: string;
    logo?: {
      '@type': 'ImageObject';
      url: string;
    };
  };
  mainEntityOfPage: {
    '@type': 'WebPage';
    '@id': string;
  };
}

export interface ProjectSchema {
  '@context': string;
  '@type': 'SoftwareApplication';
  name: string;
  description: string;
  url: string;
  applicationCategory?: string;
  operatingSystem?: string;
  offers?: {
    '@type': 'Offer';
    price: string;
    priceCurrency: string;
  };
  author: {
    '@type': 'Person';
    name: string;
  };
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface BreadcrumbSchema {
  '@context': string;
  '@type': 'BreadcrumbList';
  itemListElement: Array<{
    '@type': 'ListItem';
    position: number;
    name: string;
    item: string;
  }>;
}

export interface WebsiteSchema {
  '@context': string;
  '@type': 'WebSite';
  name: string;
  url: string;
  author?: {
    '@type': 'Person';
    name: string;
  };
}

export interface OrganizationSchema {
  '@context': string;
  '@type': ['Organization', 'ProfessionalService'];
  name: string;
  url: string;
  logo?: {
    '@type': 'ImageObject';
    url: string;
  };
  description?: string;
  sameAs?: string[];
  areaServed?: Array<{
    '@type': 'City' | 'AdministrativeArea';
    name: string;
  }>;
}

export interface FAQSchema {
  '@context': string;
  '@type': 'FAQPage';
  mainEntity: Array<{
    '@type': 'Question';
    name: string;
    acceptedAnswer: {
      '@type': 'Answer';
      text: string;
    };
  }>;
}

/**
 * Generate Person schema for the site author
 */
export function generatePersonSchema(baseUrl?: string): PersonSchema {
  const url = baseUrl || process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Brandon Shoop',
    url,
    jobTitle: 'Managing Partner',
    worksFor: {
      '@type': 'Organization',
      name: 'AGL Consulting LLC',
      url: 'https://aglflorida.com',
    },
    sameAs: ['https://www.linkedin.com/in/brandonshoop/', 'https://github.com/aglflorida/'],
    description:
      'Computer scientist and software generalist working at the intersection of technical product management and hands-on development.',
  };
}

/**
 * Generate Article/BlogPosting schema for blog posts
 */
export function generateArticleSchema(
  title: string,
  datePublished: string,
  url: string,
  excerpt?: string,
  dateModified?: string,
  baseUrl?: string,
  image?: string[],
): ArticleSchema {
  const siteUrl = baseUrl || process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';
  const logoUrl = `${siteUrl}/siteicon.png`;
  const resolvedImages = (image || [`${siteUrl}/header.jpg`]).map((img) =>
    img.startsWith('/') ? `${siteUrl}${img}` : img,
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description: excerpt,
    image: resolvedImages,
    datePublished,
    dateModified: dateModified || datePublished,
    author: {
      '@type': 'Person',
      name: 'Brandon Shoop',
      url: siteUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: 'AGL Consulting LLC',
      logo: {
        '@type': 'ImageObject',
        url: logoUrl,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  };
}

/**
 * Generate SoftwareApplication schema for projects
 */
export function generateProjectSchema(
  title: string,
  description: string,
  url: string,
  applicationCategory?: string,
  operatingSystem?: string,
): ProjectSchema {
  const schema: ProjectSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: title,
    description,
    url,
    author: {
      '@type': 'Person',
      name: 'Brandon Shoop',
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  if (applicationCategory) {
    schema.applicationCategory = applicationCategory;
  }

  if (operatingSystem) {
    schema.operatingSystem = operatingSystem;
  }

  return schema;
}

/**
 * Generate BreadcrumbList schema for navigation
 */
export function generateBreadcrumbSchema(items: BreadcrumbItem[]): BreadcrumbSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * Generate WebSite schema
 */
export function generateWebsiteSchema(baseUrl?: string): WebsiteSchema {
  const url = baseUrl || process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'AGL Consulting LLC',
    url,
    author: {
      '@type': 'Person',
      name: 'Brandon Shoop',
    },
  };
}

/**
 * Generate Organization + ProfessionalService schema for the company
 */
export function generateOrganizationSchema(baseUrl?: string): OrganizationSchema {
  const url = baseUrl || process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';
  const logoUrl = `${url}/siteicon.png`;

  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ProfessionalService'],
    name: 'AGL Consulting LLC',
    url,
    logo: {
      '@type': 'ImageObject',
      url: logoUrl,
    },
    description:
      'Fractional technical leadership and software development for small and mid-sized businesses. We help organizations modernize technology—infrastructure, developer workflows, and platform migrations—without the overhead of a full-time executive.',
    sameAs: [
      'https://www.linkedin.com/company/agl-consulting-llc/',
      'https://x.com/AGLFlorida',
      'https://github.com/aglflorida/',
      'https://play.google.com/store/apps/dev?id=5851403031328766349',
      'https://apps.apple.com/us/developer/agl-consulting-llc/id1801519023',
    ],
    areaServed: [
      { '@type': 'City', name: 'Miami, FL' },
      { '@type': 'AdministrativeArea', name: 'South Florida' },
    ],
  };
}

/**
 * Generate FAQPage schema for a set of question/answer pairs
 */
export function generateFAQSchema(items: Array<{ question: string; answer: string }>): FAQSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
