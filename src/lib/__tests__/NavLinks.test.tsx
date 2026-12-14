import { render, screen } from '@testing-library/react';
import { usePathname } from 'next/navigation';
import { NavLinks } from '../NavLinks';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
}));

const mockUsePathname = usePathname as jest.MockedFunction<typeof usePathname>;

describe('NavLinks', () => {
  it.each([
    ['/products', '/products'],
    ['/products/sample-service', '/products'],
    ['/about', '/about'],
    ['/blog/my-post', '/blog/page/1'],
    ['/blog/page/2', '/blog/page/1'],
  ])('should mark only the section of %s as current', (pathname, href) => {
    mockUsePathname.mockReturnValue(pathname);

    render(<NavLinks />);

    const current = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page');
    expect(current.map((link) => link.getAttribute('href'))).toEqual([href]);
  });

  it('should mark no link as current outside the nav sections', () => {
    mockUsePathname.mockReturnValue('/contact');

    render(<NavLinks />);

    screen.getAllByRole('link').forEach((link) => {
      expect(link).not.toHaveAttribute('aria-current');
    });
  });
});
