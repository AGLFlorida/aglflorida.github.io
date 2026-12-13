import Link from 'next/link';
import { blogPostHref } from '@/lib/blogHref';
import { getSortedPosts } from '@/lib/getPosts';
import { getSortedProducts } from '@/lib/getProducts';
import { IconLink } from '@/lib/icons';

export default async function Home() {
  const posts = getSortedPosts();
  const products = await getSortedProducts();
  const featuredPosts = posts.slice(0, 3); // Show only first 3 posts
  const services = products.filter((product) => product.type === 'consulting');

  return (
    <div className="flex flex-col lg:flex-row gap-8 mt-8">
      {/* Main Content Column */}
      <div className="w-full lg:w-2/3 space-y-8">
        <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
          <h1 className="font-heading text-h1 font-bold mb-4">
            AI changed who does the work. Your development practice has to change with it.
          </h1>
          <p className="font-heading text-h2 font-semibold mb-4">
            We don&apos;t just advise. We build.
          </p>
          <p className="text-body mb-4">
            Codebases, infrastructure, and teams were structured for people alone. We help you
            restructure them for developers working with AI.{' '}
            <Link
              href={blogPostHref('development-was-built-for-people-alone')}
              className="text-blue-800 hover:text-blue-900 underline"
            >
              Read the argument
            </Link>
            .
          </p>
          <p className="text-body mb-4">
            AGL Consulting provides hands-on technical executive leadership from Miami, remotely
            nationwide. We coach software developers and entry-level managers 1:1, and we teach
            teams to increase velocity with AI by structuring code and infrastructure so AI has the
            context it needs. We also take on AI consulting and technology consulting in Miami and
            South Florida.
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
          <h2 className="font-heading text-h2 font-semibold mb-4">
            <Link href="/products">Services</Link>
          </h2>
          <ul className="space-y-3">
            {services.map((product) => (
              <li key={product.id}>
                <Link
                  href={product.href || `/products/${product.id}`}
                  className="block hover:bg-gray-50 hover:shadow-sm p-2 -mx-2 rounded transition"
                >
                  <h3 className="font-medium text-blue-800 hover:text-blue-900">{product.title}</h3>
                  <p className="text-sm text-gray-700">{product.description}</p>
                </Link>
              </li>
            ))}
          </ul>
          <br />
          <hr />
          <Link href="/products" className="text-blue-800 hover:text-blue-900">
            More...
          </Link>
        </div>
      </div>

      {/* Sidebar */}
      <div className="w-full lg:w-1/3 space-y-8">
        <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
          <h2 className="font-heading text-h3 font-semibold mb-4">
            <Link href="/blog/page/1" className="inline-flex items-center gap-1">
              Company Blog <IconLink className="h-5 w-5" />
            </Link>
          </h2>
          <ul className="space-y-3">
            {featuredPosts.map((post) => (
              <li key={post.slug}>
                <Link
                  href={blogPostHref(post.slug)}
                  className="block hover:bg-gray-50 hover:shadow-sm p-2 -mx-2 rounded transition"
                >
                  <h3 className="font-medium text-blue-800 hover:text-blue-900">{post.title}</h3>
                  <p className="text-sm text-gray-700">{post.excerpt || post.date}</p>
                </Link>
              </li>
            ))}
          </ul>
          <br />
          <hr />
          <Link href="/blog/page/1" className="text-blue-800 hover:text-blue-900">
            More...
          </Link>
        </div>
      </div>
    </div>
  );
}
