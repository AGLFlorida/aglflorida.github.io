import {
  generateArticleSchema,
  generateBreadcrumbSchema,
  generatePersonSchema,
  generateProjectSchema,
  generateWebsiteSchema,
} from '../schema';

describe('schema', () => {
  const originalEnv = process.env.NEXT_PUBLIC_BASE_URL;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_BASE_URL = 'https://aglflorida.com';
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_BASE_URL = originalEnv;
  });

  describe('generatePersonSchema', () => {
    it('should use provided baseUrl', () => {
      const schema = generatePersonSchema('https://example.com');

      expect(schema.url).toBe('https://example.com');
    });

    it('should fallback to default URL when env var is not set', () => {
      delete process.env.NEXT_PUBLIC_BASE_URL;
      const schema = generatePersonSchema();

      expect(schema.url).toBe('https://aglflorida.com');
    });
  });

  describe('generateArticleSchema', () => {
    it('should generate BlogPosting schema with required fields', () => {
      const schema = generateArticleSchema(
        'Test Post',
        '2025-01-01',
        'https://aglflorida.com/blog/test-post',
        'Test excerpt',
      );

      expect(schema.headline).toBe('Test Post');
      expect(schema.description).toBe('Test excerpt');
      expect(schema.datePublished).toBe('2025-01-01');
      expect(schema.dateModified).toBe('2025-01-01');
      expect(schema.author.url).toBe('https://aglflorida.com');
      expect(schema.publisher.logo?.url).toBe('https://aglflorida.com/siteicon.png');
      expect(schema.mainEntityOfPage).toEqual({
        '@type': 'WebPage',
        '@id': 'https://aglflorida.com/blog/test-post',
      });
      expect(schema.image).toEqual(['https://aglflorida.com/header.jpg']);
    });

    it('should use provided image when given', () => {
      const schema = generateArticleSchema(
        'Test Post',
        '2025-01-01',
        'https://aglflorida.com/blog/test-post',
        'Test excerpt',
        undefined,
        undefined,
        ['https://aglflorida.com/custom-image.jpg'],
      );

      expect(schema.image).toEqual(['https://aglflorida.com/custom-image.jpg']);
    });

    it('should resolve a site-relative image path to an absolute URL', () => {
      const schema = generateArticleSchema(
        'Test Post',
        '2025-01-01',
        'https://aglflorida.com/blog/test-post',
        'Test excerpt',
        undefined,
        undefined,
        ['/assets/custom-image.jpg'],
      );

      expect(schema.image).toEqual(['https://aglflorida.com/assets/custom-image.jpg']);
    });

    it('should use dateModified when provided', () => {
      const schema = generateArticleSchema(
        'Test Post',
        '2025-01-01',
        'https://aglflorida.com/blog/test-post',
        'Test excerpt',
        '2025-01-02',
      );

      expect(schema.dateModified).toBe('2025-01-02');
    });

    it('should use provided baseUrl', () => {
      const schema = generateArticleSchema(
        'Test Post',
        '2025-01-01',
        'https://example.com/blog/test-post',
        'Test excerpt',
        undefined,
        'https://example.com',
      );

      expect(schema.author.url).toBe('https://example.com');
      expect(schema.publisher.logo?.url).toBe('https://example.com/siteicon.png');
    });
  });

  describe('generateProjectSchema', () => {
    it('should generate SoftwareApplication schema with required fields', () => {
      const schema = generateProjectSchema(
        'Test Project',
        'Test description',
        'https://aglflorida.com/projects/test-project',
      );

      expect(schema.name).toBe('Test Project');
      expect(schema.description).toBe('Test description');
      expect(schema.url).toBe('https://aglflorida.com/projects/test-project');
      expect(schema.offers).toEqual({
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      });
    });

    it('should include applicationCategory when provided', () => {
      const schema = generateProjectSchema(
        'Test Project',
        'Test description',
        'https://aglflorida.com/projects/test-project',
        'MobileApplication',
      );

      expect(schema.applicationCategory).toBe('MobileApplication');
    });

    it('should include operatingSystem when provided', () => {
      const schema = generateProjectSchema(
        'Test Project',
        'Test description',
        'https://aglflorida.com/projects/test-project',
        undefined,
        'iOS, Android',
      );

      expect(schema.operatingSystem).toBe('iOS, Android');
    });
  });

  describe('generateBreadcrumbSchema', () => {
    it('should generate BreadcrumbList schema with correct structure', () => {
      const items = [
        { name: 'Home', url: 'https://aglflorida.com' },
        { name: 'Blog', url: 'https://aglflorida.com/blog' },
        { name: 'Post', url: 'https://aglflorida.com/blog/post' },
      ];

      const schema = generateBreadcrumbSchema(items);

      expect(schema.itemListElement).toHaveLength(3);
      expect(schema.itemListElement[0]).toEqual({
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://aglflorida.com',
      });
      expect(schema.itemListElement[1]).toEqual({
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: 'https://aglflorida.com/blog',
      });
      expect(schema.itemListElement[2]).toEqual({
        '@type': 'ListItem',
        position: 3,
        name: 'Post',
        item: 'https://aglflorida.com/blog/post',
      });
    });
  });

  describe('generateWebsiteSchema', () => {
    it('should use provided baseUrl', () => {
      const schema = generateWebsiteSchema('https://example.com');

      expect(schema.url).toBe('https://example.com');
    });

    it('should fallback to default URL when env var is not set', () => {
      delete process.env.NEXT_PUBLIC_BASE_URL;
      const schema = generateWebsiteSchema();

      expect(schema.url).toBe('https://aglflorida.com');
    });
  });
});
