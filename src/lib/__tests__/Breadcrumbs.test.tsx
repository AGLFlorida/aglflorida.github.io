import { render, screen } from '@testing-library/react';
import { usePathname } from 'next/navigation';
import { Breadcrumbs } from '../Breadcrumbs';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
}));

// When mounted, Breadcrumbs shows path-based crumbs; when not mounted, a placeholder.
// Force "mounted" in tests so path-based breadcrumbs render.
jest.mock('react', () => {
  const actual = jest.requireActual<typeof import('react')>('react');
  return {
    ...actual,
    useSyncExternalStore: jest.fn(
      (
        _subscribe: () => () => void,
        _getClientSnapshot: () => boolean,
        _getServerSnapshot: () => boolean,
      ) => true,
    ),
  };
});

const mockUsePathname = usePathname as jest.MockedFunction<typeof usePathname>;

describe('Breadcrumbs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render breadcrumbs for nested paths', () => {
    mockUsePathname.mockReturnValue('/blog/my-post');

    render(<Breadcrumbs />);

    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('blog')).toBeInTheDocument();
    expect(screen.getByText('my post')).toBeInTheDocument();
  });

  it('should render nothing on the home page', () => {
    mockUsePathname.mockReturnValue('/');

    render(<Breadcrumbs />);

    expect(screen.queryByLabelText('Breadcrumbs')).not.toBeInTheDocument();
  });

  it('should handle URL-encoded segments', () => {
    mockUsePathname.mockReturnValue('/blog/my%20awesome%20post');

    render(<Breadcrumbs />);

    expect(screen.getByText('my awesome post')).toBeInTheDocument();
  });

  it('should have proper aria-label for accessibility', () => {
    mockUsePathname.mockReturnValue('/projects/recall-kit');

    render(<Breadcrumbs />);

    const nav = screen.getByLabelText('Breadcrumbs');
    expect(nav).toBeInTheDocument();
  });

  it('should create correct hrefs for each breadcrumb', () => {
    mockUsePathname.mockReturnValue('/projects/recall-kit');

    render(<Breadcrumbs />);

    expect(screen.getByText('Home').closest('a')).toHaveAttribute('href', '/');
    expect(screen.getByText('projects').closest('a')).toHaveAttribute('href', '/projects');
    expect(screen.getByText('RecallKit').closest('a')).toHaveAttribute(
      'href',
      '/projects/recall-kit',
    );
  });

  it('should label the products section as services', () => {
    mockUsePathname.mockReturnValue('/products/sample');

    render(<Breadcrumbs />);

    expect(screen.getByText('services').closest('a')).toHaveAttribute('href', '/products');
  });

  it('should link the blog crumb to the first page and hide pagination', () => {
    mockUsePathname.mockReturnValue('/blog/page/2');

    render(<Breadcrumbs />);

    expect(screen.getByText('blog').closest('a')).toHaveAttribute('href', '/blog/page/1');
    expect(screen.queryByText('page')).not.toBeInTheDocument();
    expect(screen.queryByText('2')).not.toBeInTheDocument();
  });

  it.each([
    ['/blog/vesselog-1-2-2-web', 'VesseLog 1-2-2 web'],
    ['/policies/n-back-policy', 'Dual N-Back policy'],
  ])('should label %s with product names and versions intact', (path, label) => {
    mockUsePathname.mockReturnValue(path);

    render(<Breadcrumbs />);

    expect(screen.getByText(label)).toBeInTheDocument();
  });
});
