// Mock the lib functions BEFORE importing the page
jest.mock('@/lib/getPosts');
jest.mock('fs');
jest.mock('gray-matter');
jest.mock('remark-html', () => jest.fn());
jest.mock('remark', () => ({
  remark: jest.fn(() => ({
    use: jest.fn().mockReturnThis(),
    process: jest.fn().mockResolvedValue({
      toString: () => '<p>Processed HTML content</p>',
    }),
  })),
}));

import { render, screen } from '@testing-library/react';
import { getPostBySlug, getSortedPosts } from '@/lib/getPosts';
import BlogPostPage, { generateStaticParams } from '../../[slug]/page';

const mockGetPostBySlug = getPostBySlug as jest.MockedFunction<typeof getPostBySlug>;
const mockGetSortedPosts = getSortedPosts as jest.MockedFunction<typeof getSortedPosts>;

describe('BlogPostPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetSortedPosts.mockReturnValue([]);
  });

  it('should render blog post with content', async () => {
    mockGetPostBySlug.mockResolvedValue({
      slug: 'my-post',
      title: 'My Blog Post',
      date: '2025-01-01',
      excerpt: 'Post excerpt',
      contentHtml: '<p>Blog post content</p>',
    });

    const params = Promise.resolve({ slug: 'my-post' });
    const page = await BlogPostPage({ params });
    const { container } = render(page);

    expect(screen.getByText('My Blog Post')).toBeInTheDocument();
    expect(screen.getByText('January 1, 2025')).toBeInTheDocument();
    expect(container.querySelector('.prose')).toBeInTheDocument();
  });

  it('should list other recent posts but not the current one', async () => {
    const post = { date: '2025-01-01', excerpt: '', contentHtml: '' };
    mockGetPostBySlug.mockResolvedValue({ ...post, slug: 'my-post', title: 'My Blog Post' });
    mockGetSortedPosts.mockReturnValue([
      { ...post, slug: 'my-post', title: 'My Blog Post' },
      { ...post, slug: 'other-post', title: 'Other Post' },
    ]);

    render(await BlogPostPage({ params: Promise.resolve({ slug: 'my-post' }) }));

    expect(screen.getByRole('link', { name: 'Other Post' })).toHaveAttribute(
      'href',
      '/blog/other-post',
    );
    expect(screen.queryByRole('link', { name: 'My Blog Post' })).not.toBeInTheDocument();
  });

  it('should list at most three recent posts', async () => {
    const post = { date: '2025-01-01', excerpt: '', contentHtml: '' };
    mockGetPostBySlug.mockResolvedValue({ ...post, slug: 'my-post', title: 'My Blog Post' });
    mockGetSortedPosts.mockReturnValue(
      [1, 2, 3, 4].map((n) => ({ ...post, slug: `post-${n}`, title: `Recent ${n}` })),
    );

    render(await BlogPostPage({ params: Promise.resolve({ slug: 'my-post' }) }));

    expect(screen.getAllByRole('link', { name: /^Recent \d$/ })).toHaveLength(3);
  });

  it('should return a 404 when post does not exist', async () => {
    mockGetPostBySlug.mockResolvedValue(null);

    const params = Promise.resolve({ slug: 'non-existent' });

    await expect(BlogPostPage({ params })).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  });

  it('should call getPostBySlug with correct slug', async () => {
    mockGetPostBySlug.mockResolvedValue({
      slug: 'test-post',
      title: 'Test Post',
      date: '2025-01-01',
      excerpt: 'Excerpt',
      contentHtml: '<p>Content</p>',
    });

    const params = Promise.resolve({ slug: 'test-post' });
    await BlogPostPage({ params });

    expect(mockGetPostBySlug).toHaveBeenCalledWith('test-post');
  });
});

describe('generateStaticParams', () => {
  it('should generate static params from all posts', async () => {
    mockGetSortedPosts.mockReturnValue([
      { slug: 'post-1', title: 'Post 1', date: '2025-01-01', excerpt: 'Excerpt 1' },
      { slug: 'post-2', title: 'Post 2', date: '2025-01-02', excerpt: 'Excerpt 2' },
    ]);

    const params = await generateStaticParams();

    expect(params).toEqual([{ slug: 'post-1' }, { slug: 'post-2' }]);
  });
});
