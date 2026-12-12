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
    expect(screen.getByText('my-post')).toBeInTheDocument();
  });

  it('should render breadcrumbs for root path', () => {
    mockUsePathname.mockReturnValue('/');

    render(<Breadcrumbs />);

    const nav = screen.getByLabelText('Breadcrumbs');
    expect(nav).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(nav.querySelectorAll('a')).toHaveLength(1);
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
    expect(screen.getByText('recall-kit').closest('a')).toHaveAttribute(
      'href',
      '/projects/recall-kit',
    );
  });

  it('should link the blog crumb to the first page and hide pagination', () => {
    mockUsePathname.mockReturnValue('/blog/page/2');

    render(<Breadcrumbs />);

    expect(screen.getByText('blog').closest('a')).toHaveAttribute('href', '/blog/page/1');
    expect(screen.queryByText('page')).not.toBeInTheDocument();
    expect(screen.queryByText('2')).not.toBeInTheDocument();
  });
});
