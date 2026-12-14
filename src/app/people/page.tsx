import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { IconLinkedIn } from '@/lib/icons';
import { generateOpenGraphMetadata, generateTwitterMetadata } from '@/lib/metadata';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';
  const title = 'Meet the Team | AGL Consulting';
  const description =
    'Meet Aliza Shoop and Brandon Shoop of AGL Consulting, professionals who got tired of watching good teams get bad advice.';

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}/people`,
    },
    openGraph: generateOpenGraphMetadata(title, description, `${baseUrl}/people`),
    twitter: generateTwitterMetadata(title, description),
  };
}

export default async function PeoplePage() {
  return (
    <div className="py-8">
      <h1 className="font-heading text-h1 font-bold mb-8">Our People</h1>
      <p className="mb-4">Professionals who got tired of watching good teams get bad advice.</p>
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-2/3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="panel">
              <Image
                loading="eager"
                src="/people/face2.png"
                alt="Aliza Shoop"
                width={256}
                height={256}
                className="w-full max-w-64 aspect-square rounded-sm object-cover mb-4"
              />
              <h2 className="font-heading text-h3 font-semibold">
                <a
                  href="https://www.linkedin.com/in/aliza-shoop-a668a138/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brand"
                >
                  Aliza Shoop <IconLinkedIn className="inline h-4 w-4" />
                </a>
              </h2>
              <p className="text-gray-600">Co-founder</p>
            </div>
            <div className="panel">
              <Image
                loading="eager"
                src="/people/brandon.jpg"
                alt="Brandon Shoop"
                width={256}
                height={256}
                className="w-full max-w-64 aspect-square rounded-sm object-cover mb-4"
              />
              <h2 className="font-heading text-h3 font-semibold">
                <a
                  href="https://www.linkedin.com/in/brandonshoop/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brand"
                >
                  Brandon Shoop <IconLinkedIn className="inline h-4 w-4" />
                </a>
              </h2>
              <p className="text-gray-600">Co-founder</p>
            </div>
          </div>
        </div>
        <aside className="w-full lg:w-1/3">
          <div className="panel sticky top-24">
            <h2 className="font-heading text-h3 font-semibold mb-4">Company Blog</h2>
            <p className="text-gray-600 mb-4">Ideas, updates, and practical tech from the team.</p>
            <Link href="/blog/page/1" className="btn w-full">
              Read the blog
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
