import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { generateBreadcrumbSchemaForPath } from '@/lib/BreadcrumbSchema';
import { ExternalLinkItem } from '@/lib/ExternalLinkItem';
import { getSortedProducts } from '@/lib/getProducts';
import { IconLink } from '@/lib/icons';
import { jsonLdScript } from '@/lib/jsonLd';
import { generateOpenGraphMetadata, generateTwitterMetadata } from '@/lib/metadata';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';
  const title = 'Technical Coaching and AI Training Services | AGL Consulting';
  const description =
    '1:1 coaching and hands-on technical executive leadership, plus AI velocity training for software teams. Based in Miami, working remotely nationwide.';

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}/products`,
    },
    openGraph: generateOpenGraphMetadata(title, description, `${baseUrl}/products`),
    twitter: generateTwitterMetadata(title, description),
  };
}

export default async function ProductsPage() {
  const products = await getSortedProducts();
  const breadcrumbSchema = generateBreadcrumbSchemaForPath('/products');

  const mobileApps = products.filter((p) => p.type === 'mobile-app');
  const consultingPackages = products.filter((p) => p.type === 'consulting');

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbSchema) }}
      />
      <div className="bleed bg-hero mt-4 mb-12 py-16 text-white">
        <h1 className="font-heading text-h1 font-bold mb-4">
          Coaching, Leadership, and AI Training
        </h1>
        <p className="max-w-[66ch] text-gray-200">
          We work as hands-on technical executives, including 1:1 coaching for developers and new
          managers, and we teach teams to move faster with AI. AI consulting and technology
          consulting from Miami, South Florida, and remotely.
        </p>
      </div>

      {/* Consulting Packages Section */}
      <section className="mb-12">
        <h2 className="font-heading text-h2 font-semibold mb-6" id="services">
          Services
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {consultingPackages.map((product) => (
            <div key={product.id} className="panel">
              <h3 className="font-heading text-h3 font-semibold mb-2">
                <Link href={`/products/${product.id}`}>
                  {product.title} <IconLink className="h-5 w-5 inline" />
                </Link>
              </h3>
              <p className="text-gray-600 mb-4">{product.description}</p>
              {product.price && (
                <p className="text-lg font-semibold text-gray-800 mb-2">{product.price}</p>
              )}
              {product.duration && (
                <p className="text-sm text-gray-700 mb-4">Duration: {product.duration}</p>
              )}
              <Link href={`/products/${product.id}`} className="text-brand hover:text-brand-dark">
                View Details {'\u2192'}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Mobile Apps Section */}
      <section className="bleed bg-mist py-16">
        <h2 className="font-heading text-h2 font-semibold mb-6" id="products">
          Proof of Work
        </h2>
        <p className="mb-6">
          We build and ship our own software. See our{' '}
          <Link href="/projects/" className="text-brand hover:text-brand-dark underline">
            projects
          </Link>
          .
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {mobileApps.map((product) => (
            <div key={product.id} className="panel">
              {product.image && (
                <div className="mb-4">
                  <Image
                    src={product.image}
                    alt={product.title}
                    width={64}
                    height={64}
                    className="rounded-xl"
                  />
                </div>
              )}
              <h3 className="font-heading text-h3 font-semibold mb-2">
                <Link href={product.href || `/products/${product.id}`}>
                  {product.title}{' '}
                  {!product.hideTitleIcon && <IconLink className="h-5 w-5 inline" />}
                </Link>
              </h3>
              <p className="text-gray-600 mb-4">{product.description}</p>
              {product.price && (
                <p className="text-lg font-semibold text-gray-800 mb-4">{product.price}</p>
              )}
              <div className="flex flex-wrap items-center gap-4">
                {product.links?.map((link) => (
                  <ExternalLinkItem key={link.url} link={link} compact />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
