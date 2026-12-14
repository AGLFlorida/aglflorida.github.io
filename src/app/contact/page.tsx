import type { Metadata } from 'next';
import Link from 'next/link';
import { blogPostHref } from '@/lib/blogHref';
import { formatDate } from '@/lib/formatDate';
import { getSortedPosts } from '@/lib/getPosts';
import { IconLink } from '@/lib/icons';
import ContactForm from './ContactForm';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';

  return {
    title: 'Get in Touch | AGL Consulting',
    description:
      "Hard technical problems deserve a real conversation. Tell us what you're dealing with. Consulting inquiries and VesseLog support both land here.",
    alternates: {
      canonical: `${baseUrl}/contact`,
    },
  };
}

export default function ContactPage() {
  const posts = getSortedPosts();
  const featuredPosts = posts.slice(0, 4); // Show only first 4 posts

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      <h1 className="font-heading text-h1 font-bold mb-8">Get in Touch</h1>
      <p className="mb-8">
        Hard technical problems deserve a real conversation. Tell us what you&apos;re dealing with.
        Consulting inquiries and VesseLog support both land here.
      </p>
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main Content Column */}
        <div className="w-full lg:w-2/3">
          <ContactForm />
        </div>

        {/* Right Rail */}
        <div className="w-full lg:w-1/3">
          <div className="panel sticky top-24">
            <h2 className="font-heading text-h3 font-semibold mb-4">
              <Link href="/blog/page/1" className="inline-flex items-center gap-1">
                Company Blog <IconLink className="h-5 w-5" />
              </Link>
            </h2>
            <div className="space-y-6">
              {featuredPosts.map((post) => (
                <Link
                  key={blogPostHref(post.slug)}
                  href={blogPostHref(post.slug)}
                  className="group block"
                >
                  <h3 className="font-heading text-h3 font-semibold mb-2 group-hover:text-brand">
                    {post.title}
                  </h3>
                  {post.excerpt && <p className="text-sm text-gray-600 mb-2">{post.excerpt}</p>}
                  <p className="text-xs text-gray-700">{formatDate(post.date)}</p>
                </Link>
              ))}
              <Link
                href="/blog/page/1"
                className="block border-t pt-4 font-semibold text-brand hover:text-brand-dark"
              >
                All posts
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
