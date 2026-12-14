import Image from 'next/image';
import Link from 'next/link';
import { blogPostHref } from '@/lib/blogHref';
import { formatDate } from '@/lib/formatDate';
import { getSortedPosts } from '@/lib/getPosts';
import { getSortedProducts } from '@/lib/getProducts';
import { RestructureRows } from '@/lib/RestructureRows';

export default async function Home() {
  const posts = getSortedPosts();
  const products = await getSortedProducts();
  const featuredPosts = posts.slice(0, 3); // Show only first 3 posts
  const services = products.filter((product) => product.type === 'consulting');

  return (
    <>
      <section className="bleed -mt-4 bg-hero text-white">
        <div className="grid gap-12 py-16 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <div>
            <h1 className="font-heading text-4xl leading-tight font-bold text-balance md:text-5xl">
              AI changed who does the work. Your development practice has to change with it.
            </h1>
            <p className="mt-6 text-xl text-gray-200">
              We don&apos;t just advise. We build. Codebases, infrastructure, and teams were
              structured for people alone. We help you restructure them for developers working with
              AI.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link href="/contact" className="btn-contact">
                Start a conversation
              </Link>
              <Link
                href={blogPostHref('development-was-built-for-people-alone')}
                className="underline underline-offset-4 hover:text-brand-light"
              >
                Read the argument
              </Link>
            </div>
          </div>
          <Image
            src="/beads.webp"
            alt=""
            width={582}
            height={454}
            loading="eager"
            className="mx-auto w-full max-w-md"
          />
        </div>
      </section>

      <section className="py-20">
        <h2 className="font-heading text-h1 font-bold mb-8">
          <Link href="/products">Services</Link>
        </h2>
        <ul className="grid gap-8 md:grid-cols-3">
          {services.map((product) => (
            <li key={product.id} className="panel">
              <Link href={product.href || `/products/${product.id}`} className="group block">
                <h3 className="font-heading text-h3 font-semibold mb-3 group-hover:text-brand">
                  {product.title}
                </h3>
                <p className="text-gray-700">{product.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="pb-20">
        <h2 className="font-heading text-h1 font-bold mb-8">What restructuring changes</h2>
        <RestructureRows />
      </section>

      <section className="bleed bg-mist">
        <div className="grid gap-10 py-16 md:grid-cols-[auto_1fr] md:items-center">
          <figure>
            <Image
              src="/people/brandon.jpg"
              alt="Brandon Shoop"
              width={256}
              height={256}
              className="h-56 w-56 rounded-sm object-cover md:h-64 md:w-64"
            />
            <figcaption className="mt-2 text-sm">
              <span className="block font-semibold">Brandon Shoop</span>
              Managing Partner
            </figcaption>
          </figure>
          <div className="max-w-2xl">
            <h2 className="font-heading text-h2 font-semibold mb-3">Who you work with</h2>
            <p>
              AGL Consulting provides hands-on technical executive leadership from Miami, remotely
              nationwide. We coach software developers and entry-level managers 1:1, and we teach
              teams to increase velocity with AI by structuring code and infrastructure so AI has
              the context it needs. We also take on AI consulting and technology consulting in Miami
              and South Florida.
            </p>
          </div>
        </div>
      </section>

      <section className="pt-20">
        <h2 className="font-heading text-h1 font-bold mb-8">
          <Link href="/blog/page/1">Company Blog</Link>
        </h2>
        <ul>
          {featuredPosts.map((post) => (
            <li key={post.slug} className="border-t">
              <Link
                href={blogPostHref(post.slug)}
                className="group grid gap-2 py-6 md:grid-cols-[12rem_1fr]"
              >
                <p className="text-sm text-gray-600">{formatDate(post.date)}</p>
                <div className="max-w-2xl">
                  <h3 className="font-heading text-h3 font-semibold group-hover:text-brand">
                    {post.title}
                  </h3>
                  <p className="text-gray-700">{post.excerpt}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/blog/page/1" className="font-semibold text-brand hover:text-brand-dark">
          All posts
        </Link>
      </section>
    </>
  );
}
