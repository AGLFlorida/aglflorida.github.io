// Mock remark before importing getPosts
const useMock = jest.fn().mockReturnThis();
jest.mock('remark', () => ({
  remark: jest.fn(() => ({
    use: useMock,
    process: jest.fn().mockResolvedValue({ toString: () => '<p>test</p>' }),
  })),
}));

jest.mock('remark-html', () => jest.fn());

import { type BlogPost, getPostBySlug, getSortedPosts } from '../getPosts';

describe('getPosts', () => {
  describe('getSortedPosts', () => {
    it('should return an array of blog posts', () => {
      const posts = getSortedPosts();
      expect(Array.isArray(posts)).toBe(true);
      expect(posts.length).toBeGreaterThan(0);
    });

    it('should return posts with required fields', () => {
      const posts = getSortedPosts();
      posts.forEach((post: BlogPost) => {
        expect(post).toHaveProperty('slug');
        expect(post).toHaveProperty('title');
        expect(post).toHaveProperty('date');
        expect(post).toHaveProperty('excerpt');
        expect(typeof post.slug).toBe('string');
        expect(typeof post.title).toBe('string');
        expect(typeof post.date).toBe('string');
        expect(typeof post.excerpt).toBe('string');
      });
    });

    it('should sort posts by date in descending order (newest first)', () => {
      const posts = getSortedPosts();
      if (posts.length < 2) return;

      for (let i = 0; i < posts.length - 1; i++) {
        const currentDate = new Date(posts[i].date);
        const nextDate = new Date(posts[i + 1].date);
        expect(currentDate.getTime()).toBeGreaterThanOrEqual(nextDate.getTime());
      }
    });

    it('should have valid slug format (no .md extension)', () => {
      const posts = getSortedPosts();
      posts.forEach((post: BlogPost) => {
        expect(post.slug).not.toContain('.md');
        expect(post.slug.length).toBeGreaterThan(0);
      });
    });

    it('should exclude posts dated after today', () => {
      const posts = getSortedPosts();
      const today = new Date().toISOString().slice(0, 10);
      posts.forEach((post: BlogPost) => {
        expect(post.date <= today).toBe(true);
      });
    });
  });

  describe('getPostBySlug', () => {
    it('should return a post with all required fields for a valid slug', async () => {
      const posts = getSortedPosts();
      if (posts.length === 0) return;

      const firstPost = posts[0];
      const post = await getPostBySlug(firstPost.slug);

      expect(post).toBeDefined();
      expect(post).toHaveProperty('slug');
      expect(post).toHaveProperty('title');
      expect(post).toHaveProperty('date');
      expect(post).toHaveProperty('excerpt');
      expect(post).toHaveProperty('contentHtml');
      expect(typeof post?.slug).toBe('string');
      expect(typeof post?.title).toBe('string');
      expect(typeof post?.date).toBe('string');
      expect(typeof post?.excerpt).toBe('string');
      expect(typeof post?.contentHtml).toBe('string');
    });

    it('should return the correct post for a given slug', async () => {
      const posts = getSortedPosts();
      if (posts.length === 0) return;

      const testPost = posts[0];
      const post = await getPostBySlug(testPost.slug);

      expect(post).toBeDefined();
      expect(post?.slug).toBe(testPost.slug);
      expect(post?.title).toBe(testPost.title);
    });

    it('should return null for a non-existent slug', async () => {
      await expect(getPostBySlug('non-existent-slug-12345')).resolves.toBeNull();
    });

    it('should not disable remark-html sanitization when rendering markdown', async () => {
      const posts = getSortedPosts();
      if (posts.length === 0) return;

      useMock.mockClear();
      await getPostBySlug(posts[0].slug);

      // remark-html defaults to sanitize: true. Passing { sanitize: false }
      // would disable XSS protection on rendered post HTML, so .use must be
      // called with no options (or an options object that doesn't disable it).
      const htmlUseCall = useMock.mock.calls.find((call) => call.length > 0);
      if (htmlUseCall && htmlUseCall.length > 1) {
        expect(htmlUseCall[1]).not.toEqual(expect.objectContaining({ sanitize: false }));
      }
    });
  });
});
