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
    <div className="max-w-7xl mx-auto py-8 px-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbSchema) }}
      />
      <h1 className="font-heading text-h1 font-bold mb-8">Coaching, Leadership, and AI Training</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main Content Column */}
        <div className="w-full lg:w-2/3">
          <p className="mb-8">
            We work as hands-on technical executives, including 1:1 coaching for developers and new
            managers, and we teach teams to move faster with AI. AI consulting and technology
            consulting from Miami, South Florida, and remotely.
          </p>

          {/* Consulting Packages Section */}
          <section className="mb-12">
            <h2 className="font-heading text-h2 font-semibold mb-6" id="services">
              Services
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {consultingPackages.map((product) => (
                <div
                  key={product.id}
                  className="bg-white p-6 rounded-lg shadow border border-gray-100"
                >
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
                  <Link
                    href={`/products/${product.id}`}
                    className="text-blue-700 hover:text-blue-800"
                  >
                    View Details {'\u2192'}
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* Mobile Apps Section */}
          <section>
            <h2 className="font-heading text-h2 font-semibold mb-6" id="products">
              Proof of Work
            </h2>
            <p className="mb-6">
              We build and ship our own software. See our{' '}
              <Link href="/projects/" className="text-blue-700 hover:text-blue-800 underline">
                projects
              </Link>
              .
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {mobileApps.map((product) => (
                <div
                  key={product.id}
                  className="bg-white p-6 rounded-lg shadow border border-gray-100"
                >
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

        {/* Right Rail */}
        <div className="w-full lg:w-1/3">
          <div className="bg-white p-6 rounded-lg shadow border border-gray-100 sticky top-8">
            <h2 className="font-heading text-h3 font-semibold mb-4">Contact Us</h2>
            <p className="text-gray-600 mb-4">
              Interested in learning more about our products or services? Get in touch with us to
              discuss how we can help.
            </p>
            <Link
              href="/contact/"
              className="inline-block bg-gray-800 text-white px-6 py-3 rounded-lg hover:bg-gray-700 hover:shadow-md transition-all text-center font-semibold w-full"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
