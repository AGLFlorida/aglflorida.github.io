import { getCrumbs } from './crumbs';
import { generateBreadcrumbSchema } from './schema';

/**
 * Generate breadcrumb schema for a given pathname
 * Used in page components to add BreadcrumbList structured data
 */
export function generateBreadcrumbSchemaForPath(pathname: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';

  const items = [
    { name: 'Home', url: baseUrl },
    ...getCrumbs(pathname).map(({ segment, href }) => {
      const name = decodeURIComponent(segment)
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
      return {
        name,
        url: `${baseUrl}${href}`,
      };
    }),
  ];

  return generateBreadcrumbSchema(items);
}
