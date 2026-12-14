'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSyncExternalStore } from 'react';
import { APP_NAMES } from './appNames';
import { getCrumbs } from './crumbs';

// Product names keep their spelling; version numbers keep their hyphens
function toLabel(segment: string) {
  return Object.entries(APP_NAMES)
    .reduce((label, [slug, name]) => label.replace(slug, name), segment)
    .replace(/(?<!\d|\bN)-|-(?!\d|Back\b)/g, ' ');
}

let clientMounted = false;

function subscribeToMounted(callback: () => void) {
  if (clientMounted) {
    callback();
    return () => {};
  }
  const id = requestAnimationFrame(() => {
    clientMounted = true;
    callback();
  });
  return () => cancelAnimationFrame(id);
}

function getServerSnapshot() {
  return false;
}

function getClientSnapshot() {
  return clientMounted;
}

/**
 * Renders path-based breadcrumbs. Uses a static placeholder until after mount
 * so the built HTML and first client render match (avoids hydration mismatch #418).
 * Site is 100% static (no backend, no SSR).
 */
export const Breadcrumbs = () => {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(subscribeToMounted, getClientSnapshot, getServerSnapshot);

  // The home page has no trail to show
  if (pathname === '/') {
    return null;
  }

  if (!mounted) {
    return (
      <nav aria-label="Breadcrumbs">
        <span className="text-sm">
          <Link href="/" className="text-brand hover:underline">
            Home
          </Link>
        </span>
      </nav>
    );
  }

  const crumbs = getCrumbs(pathname).map(({ segment, href }) => {
    const label = toLabel(decodeURIComponent(segment));
    return (
      <span key={href} className="text-sm">
        {' / '}
        <Link
          href={href}
          className="inline-block text-brand first-letter:uppercase hover:underline"
        >
          {label}
        </Link>
      </span>
    );
  });

  return (
    <nav aria-label="Breadcrumbs">
      <span className="text-sm">
        <Link href="/" className="text-brand hover:underline">
          Home
        </Link>
      </span>
      {crumbs}
    </nav>
  );
};
