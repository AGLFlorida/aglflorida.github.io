import './globals.css';

import type { Metadata } from 'next';
import localFont from 'next/font/local';
import Link from 'next/link';
import { Breadcrumbs } from '@/lib/Breadcrumbs';
import { IconAppStore, IconGithub, IconGooglePlay, IconLinkedIn, IconX } from '@/lib/icons';
import { jsonLdScript } from '@/lib/jsonLd';
import { generateOpenGraphMetadata, generateTwitterMetadata } from '@/lib/metadata';
import { NavLinks } from '@/lib/NavLinks';
import {
  generateOrganizationSchema,
  generatePersonSchema,
  generateWebsiteSchema,
} from '@/lib/schema';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';
  const title = 'Restructuring Software Development for AI | AGL Consulting';
  const description =
    'AI changed who does the work. We help teams restructure development for AI, with 1:1 coaching and AI training from Miami and remotely.';

  return {
    title,
    description,
    alternates: {
      canonical: baseUrl,
    },
    // Set only on the GitHub Pages preview build
    ...(process.env.NEXT_PUBLIC_NOINDEX === 'true' && { robots: { index: false, follow: false } }),
    icons: {
      icon: '/favicon.png',
    },
    openGraph: generateOpenGraphMetadata(title, description, baseUrl),
    twitter: generateTwitterMetadata(title, description),
  };
}

// export const metadata = {
//   title: 'AGL Consulting LLC',
//   description: 'AGL Consulting LLC is a software development company based in Florida.',
//   icons: {
//     icon: '/favicon.png',
//   },
//   alternates: {
//     canonical: ${process.env.NEXT_PUBLIC_BASE_URL},
//   },
// };

// Latin variable fonts from @fontsource-variable 5.3.1 (Google Fonts builds, OFL-1.1: public/fonts/OFL-*.txt).
const sourceSans = localFont({
  src: './fonts/source-sans-3-latin-wght-normal.woff2',
  weight: '400 700',
  variable: '--font-source-sans',
});

const sourceSerif = localFont({
  src: './fonts/source-serif-4-latin-wght-normal.woff2',
  weight: '600 700',
  variable: '--font-source-serif',
  adjustFontFallback: 'Times New Roman',
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const currentYear = new Date().getFullYear();
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';
  const organizationSchema = generateOrganizationSchema(baseUrl);
  const personSchema = generatePersonSchema(baseUrl);
  const websiteSchema = generateWebsiteSchema(baseUrl);

  return (
    <html lang="en" className={`${sourceSans.variable} ${sourceSerif.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(personSchema) }}
        />
      </head>
      <body className="bg-paper text-ink">
        <header className="sticky top-0 z-50 border-b bg-white">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:gap-x-8">
            <Link href="/" className="flex items-center gap-2 sm:gap-3">
              <picture className="h-10 w-10 shrink-0 sm:h-12 sm:w-12">
                <source srcSet="/logo-mark.avif" type="image/avif" />
                <source srcSet="/logo-mark.webp" type="image/webp" />
                <img
                  src="/logo-mark.png"
                  alt=""
                  width={48}
                  height={48}
                  className="h-10 w-10 sm:h-12 sm:w-12"
                />
              </picture>
              <span className="font-heading text-lg font-bold sm:text-xl">AGL Consulting</span>
            </Link>

            <nav className="order-last w-full flex gap-8 md:order-none md:w-auto md:ml-auto">
              <NavLinks />
            </nav>

            <Link href="/contact" className="btn-contact py-2! px-4!">
              Contact
            </Link>
          </div>
        </header>
        <main className="max-w-7xl mx-auto p-4">
          <Breadcrumbs />
          {children}
        </main>
        <footer className="mt-24 bg-ink text-gray-300">
          <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div>
                <h2 className="text-caption font-semibold text-gray-100 uppercase tracking-wider mb-4">
                  Site
                </h2>
                <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
                  <li>
                    <Link href="/" prefetch={false} className="hover:text-white transition">
                      Home
                    </Link>
                  </li>
                  <li>
                    <Link href="/products" prefetch={false} className="hover:text-white transition">
                      Services
                    </Link>
                  </li>
                  <li>
                    <Link href="/people" prefetch={false} className="hover:text-white transition">
                      People
                    </Link>
                  </li>
                  <li>
                    <Link href="/policies" prefetch={false} className="hover:text-white transition">
                      Policies
                    </Link>
                  </li>
                  <li>
                    <Link href="/partners" prefetch={false} className="hover:text-white transition">
                      Partners
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h2 className="text-caption font-semibold text-gray-100 uppercase tracking-wider mb-4">
                  About
                </h2>
                <ul className="space-y-2">
                  <li>
                    <Link href="/about" prefetch={false} className="hover:text-white transition">
                      About AGL
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog/page/1"
                      prefetch={false}
                      className="hover:text-white transition"
                    >
                      Company Blog
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h2 className="text-caption font-semibold text-gray-100 uppercase tracking-wider mb-4">
                  Legal
                </h2>
                <ul className="space-y-2">
                  <li>
                    <Link href="/privacy" prefetch={false} className="hover:text-white transition">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link href="/security" prefetch={false} className="hover:text-white transition">
                      Security Policy
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/accessibility"
                      prefetch={false}
                      className="hover:text-white transition"
                    >
                      Accessibility Statement
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h2 className="text-caption font-semibold text-gray-100 uppercase tracking-wider mb-4">
                  Connect
                </h2>
                <div className="flex flex-wrap gap-4 mb-4">
                  <a
                    href="https://www.linkedin.com/company/agl-consulting-llc/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xl text-gray-300 hover:text-white transition inline-flex"
                    aria-label="LinkedIn"
                  >
                    <IconLinkedIn className="h-5 w-5" />
                  </a>
                  <a
                    href="https://x.com/AGLFlorida"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xl text-gray-300 hover:text-white transition inline-flex"
                    aria-label="X"
                  >
                    <IconX className="h-5 w-5" />
                  </a>
                  <a
                    href="https://github.com/aglflorida/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xl text-gray-300 hover:text-white transition inline-flex"
                    aria-label="GitHub"
                  >
                    <IconGithub className="h-5 w-5" />
                  </a>
                  <a
                    href="https://play.google.com/store/apps/dev?id=5851403031328766349"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xl text-gray-300 hover:text-white transition inline-flex"
                    aria-label="Google Play"
                  >
                    <IconGooglePlay className="h-5 w-5" />
                  </a>
                  <a
                    href="https://apps.apple.com/us/developer/agl-consulting-llc/id1801519023"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xl text-gray-300 hover:text-white transition inline-flex"
                    aria-label="App Store"
                  >
                    <IconAppStore className="h-5 w-5" />
                  </a>
                </div>
                <ul className="space-y-2">
                  <li>
                    <Link href="/contact" prefetch={false} className="hover:text-white transition">
                      Contact Us
                    </Link>
                  </li>
                  <li>
                    <a
                      href="https://coff.ee/aglflorida"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition"
                    >
                      Support Us
                    </a>
                  </li>
                </ul>
              </div>
            </div>
            <div className="mt-12 pt-8 border-t border-gray-700 text-center text-sm text-gray-200">
              {'\u00A9'} {currentYear} AGL Consulting LLC
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
