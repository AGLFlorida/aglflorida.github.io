import type { ResolvingMetadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { generateBreadcrumbSchemaForPath } from '@/lib/BreadcrumbSchema';
import { blogPostHref } from '@/lib/blogHref';
import { formatDate } from '@/lib/formatDate';
import { getPostBySlug, getSortedPosts } from '@/lib/getPosts';
import { jsonLdScript } from '@/lib/jsonLd';
import { metadataFactory } from '@/lib/metadata';
import { generateArticleSchema } from '@/lib/schema';

export async function generateStaticParams() {
  const posts = getSortedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }, parent: ResolvingMetadata) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return metadataFactory('Blog', 'Post Not Found')({ params: Promise.resolve({ slug }) }, parent);
  }

  return metadataFactory('Blog', post.title, {
    description: post.excerpt,
    type: 'article',
  })({ params: Promise.resolve({ slug }) }, parent);
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { slug } = await params;

  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';
  const url = `${baseUrl}/blog/${slug}`;
  const articleSchema = generateArticleSchema(
    post.title,
    post.date,
    url,
    post.excerpt,
    undefined,
    baseUrl,
    post.image ? [post.image] : undefined,
  );
  const breadcrumbSchema = generateBreadcrumbSchemaForPath(`/blog/${slug}`);

  const recentPosts = getSortedPosts()
    .filter((recent) => recent.slug !== post.slug)
    .slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbSchema) }}
      />
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main Content Column */}
        <div className="w-full lg:w-2/3">
          <div className="panel">
            <h1 className="font-heading text-h1 font-bold mb-2">{post.title}</h1>
            <div className="flex items-center gap-4 text-sm text-gray-700 mb-6">
              <p>{formatDate(post.date)}</p>
              <span className="text-gray-300">•</span>
              <p>By Brandon Shoop</p>
            </div>
            <article
              className="prose max-w-none"
              dangerouslySetInnerHTML={{ __html: post.contentHtml }}
            />
          </div>
        </div>

        {/* Right Rail */}
        <div className="w-full lg:w-1/3">
          <div className="sticky top-24 space-y-8">
            <div className="panel">
              <div className="flex items-center gap-4 mb-3">
                <Image
                  src="/people/brandon.jpg"
                  alt=""
                  width={64}
                  height={64}
                  className="h-16 w-16 rounded-sm object-cover"
                />
                <div>
                  <h2 className="font-heading text-h3 font-semibold">Brandon Shoop</h2>
                  <p className="text-sm text-gray-700">Managing Partner</p>
                </div>
              </div>
              <p className="text-gray-600 mb-4">
                Hands-on technical executive leadership, 1:1 coaching, and AI training for software
                teams.
              </p>
              <Link href="/contact/" className="btn-contact w-full">
                Contact Us
              </Link>
            </div>
            <div className="panel">
              <h2 className="font-heading text-h3 font-semibold mb-4">Recent Posts</h2>
              <ul className="space-y-3 mb-4">
                {recentPosts.map((recent) => (
                  <li key={recent.slug}>
                    <Link
                      href={blogPostHref(recent.slug)}
                      className="font-semibold text-brand hover:text-brand-dark"
                    >
                      {recent.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/blog/page/1" className="btn w-full">
                View All Posts
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
