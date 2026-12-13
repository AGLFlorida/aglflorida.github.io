jest.mock('@/lib/getProducts');
jest.mock('@/lib/getPosts');
jest.mock('remark-html', () => jest.fn());
jest.mock('remark', () => ({ remark: jest.fn() }));

import { render, screen } from '@testing-library/react';
import { getSortedPosts } from '@/lib/getPosts';
import { getSortedProducts } from '@/lib/getProducts';
import Home from '../page';

const mockGetSortedProducts = getSortedProducts as jest.MockedFunction<typeof getSortedProducts>;
const mockGetSortedPosts = getSortedPosts as jest.MockedFunction<typeof getSortedPosts>;

describe('Home', () => {
  it('lists consulting services and leaves out apps', async () => {
    const base = { date: '2026-01-01', description: 'Summary', contentHtml: '' };
    mockGetSortedPosts.mockReturnValue([]);
    mockGetSortedProducts.mockResolvedValue([
      { ...base, id: 'app', title: 'Sample App', type: 'mobile-app' },
      { ...base, id: 'service', title: 'Sample Service', type: 'consulting' },
    ]);

    render(await Home());

    expect(screen.getByRole('link', { name: /Sample Service/ })).toHaveAttribute(
      'href',
      '/products/service',
    );
    expect(screen.queryByRole('link', { name: /Sample App/ })).not.toBeInTheDocument();
  });
});
