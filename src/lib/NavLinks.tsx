'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_LINKS = [
  { href: '/products', section: '/products', label: 'Services' },
  { href: '/about', section: '/about', label: 'About' },
  { href: '/blog/page/1', section: '/blog', label: 'Blog' },
] as const;

export function NavLinks() {
  const pathname = usePathname();

  return NAV_LINKS.map(({ href, section, label }) => {
    const isCurrent = pathname?.startsWith(section);
    return (
      <Link
        key={href}
        href={href}
        aria-current={isCurrent ? (pathname === href ? 'page' : 'true') : undefined}
        className={`border-b-2 py-1 font-semibold hover:text-brand ${isCurrent ? 'border-brand-light' : 'border-transparent'}`}
      >
        {label}
      </Link>
    );
  });
}
