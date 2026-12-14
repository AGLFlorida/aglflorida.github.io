const BLOG_INDEX_HREF = '/blog/page/1';

/**
 * Breadcrumb segments for a pathname, linking only to pages that do not redirect
 */
export function getCrumbs(pathname: string) {
  const segments = pathname.split('/').filter(Boolean);
  // Pagination is not a level of its own
  const isBlogIndex = segments[0] === 'blog' && segments[1] === 'page';
  const visible = isBlogIndex ? ['blog'] : segments;

  return visible.map((segment, index) => {
    const href = `/${visible.slice(0, index + 1).join('/')}`;
    // The products section is called Services everywhere in the UI
    const name = segment === 'products' ? 'services' : segment;
    return { segment: name, href: href === '/blog' ? BLOG_INDEX_HREF : href };
  });
}
