import { generateBreadcrumbSchemaForPath } from '../BreadcrumbSchema';

describe('BreadcrumbSchema', () => {
  const originalEnv = process.env.NEXT_PUBLIC_BASE_URL;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_BASE_URL = 'https://aglflorida.com';
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_BASE_URL = originalEnv;
  });

  describe('generateBreadcrumbSchemaForPath', () => {
    it('should generate breadcrumb for home path', () => {
      const schema = generateBreadcrumbSchemaForPath('/');

      expect(schema.itemListElement).toHaveLength(1);
      expect(schema.itemListElement[0]).toEqual({
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://aglflorida.com',
      });
    });

    it('should generate breadcrumb for single segment path', () => {
      const schema = generateBreadcrumbSchemaForPath('/blog');

      expect(schema.itemListElement).toHaveLength(2);
      expect(schema.itemListElement[0].name).toBe('Home');
      expect(schema.itemListElement[1]).toEqual({
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: 'https://aglflorida.com/blog/page/1',
      });
    });

    it('should generate breadcrumb for nested paths', () => {
      const schema = generateBreadcrumbSchemaForPath('/blog/my-post');

      expect(schema.itemListElement).toHaveLength(3);
      expect(schema.itemListElement[0].name).toBe('Home');
      expect(schema.itemListElement[1]).toEqual({
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: 'https://aglflorida.com/blog/page/1',
      });
      expect(schema.itemListElement[2]).toEqual({
        '@type': 'ListItem',
        position: 3,
        name: 'My Post',
        item: 'https://aglflorida.com/blog/my-post',
      });
    });

    it('should humanize path segments with mixed hyphens and underscores', () => {
      const schema = generateBreadcrumbSchemaForPath('/blog/my-awesome_post');

      expect(schema.itemListElement[2].name).toBe('My Awesome Post');
    });

    it('should handle URL encoded segments', () => {
      const schema = generateBreadcrumbSchemaForPath('/blog/my%20post');

      expect(schema.itemListElement[2].name).toBe('My Post');
    });

    it('should collapse blog pagination into the Blog crumb', () => {
      const schema = generateBreadcrumbSchemaForPath('/blog/page/2');

      expect(schema.itemListElement).toHaveLength(2);
      expect(schema.itemListElement[1].name).toBe('Blog');
    });

    it('should use correct base URL from environment', () => {
      process.env.NEXT_PUBLIC_BASE_URL = 'https://example.com';
      const schema = generateBreadcrumbSchemaForPath('/blog');

      expect(schema.itemListElement[0].item).toBe('https://example.com');
      expect(schema.itemListElement[1].item).toBe('https://example.com/blog/page/1');
    });

    it('should fallback to default URL when env var is not set', () => {
      delete process.env.NEXT_PUBLIC_BASE_URL;
      const schema = generateBreadcrumbSchemaForPath('/blog');

      expect(schema.itemListElement[0].item).toBe('https://aglflorida.com');
    });
  });
});
