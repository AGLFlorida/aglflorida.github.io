import Link from 'next/link';
import { blogPostHref } from '@/lib/blogHref';
import { getSortedPosts } from '@/lib/getPosts';
import { getSortedProducts } from '@/lib/getProducts';
import { getSortedProjects } from '@/lib/getProjects';
import { IconLink } from '@/lib/icons';

export default async function Home() {
  const posts = getSortedPosts();
  const products = await getSortedProducts();
  const projects = await getSortedProjects();
  const featuredPosts = posts.slice(0, 3); // Show only first 3 posts
  const featuredProjects = projects.slice(0, 2); // Show only first 2 projects
  const featuredProducts = products.slice(0, 5);

  return (
    <div className="flex flex-col lg:flex-row gap-8 mt-8">
      {/* Main Content Column */}
      <div className="w-full lg:w-2/3 space-y-8">
        <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
          <h1 className="font-heading text-h1 font-bold mb-4">
            Fractional CTO and Technology Consulting in Miami
          </h1>
          <p className="font-heading text-h2 font-semibold mb-4">
            We don&apos;t just advise. We build.
          </p>
          <p className="text-body mb-4">
            AGL Consulting provides fractional technical leadership to organizations facing hard
            problems, across South Florida and remotely nationwide. Not from a whiteboard, but from
            the trenches of building real products. Our consultants are practitioners. The same
            rigor we apply to our own software is what you get when you hire us.
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
          <h2 className="font-heading text-h2 font-semibold mb-4">
            <Link href="/products">Products &amp; Services</Link>
          </h2>
          <ul className="space-y-3">
            {featuredProducts.map((product) => (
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

        <div className="bg-white p-6 rounded-lg shadow border border-gray-100">
          <h2 className="font-heading text-h3 font-semibold mb-4">
            <Link href="/projects/" className="inline-flex items-center gap-1">
              Projects <IconLink className="h-5 w-5" />
            </Link>
          </h2>
          <ul className="space-y-3">
            {featuredProjects.map((project) => (
              <li key={project.id}>
                <Link
                  href={`/projects/${project.id}`}
                  className="block hover:bg-gray-50 hover:shadow-sm p-2 -mx-2 rounded transition"
                >
                  <h3 className="font-medium text-blue-800 hover:text-blue-900">{project.title}</h3>
                  <p className="text-sm text-gray-700">{project.description}</p>
                </Link>
              </li>
            ))}
          </ul>
          <br />
          <hr />
          <Link href="/projects/" className="text-blue-800 hover:text-blue-900">
            More...
          </Link>
        </div>
      </div>
    </div>
  );
}
