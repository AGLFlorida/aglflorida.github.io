import type { Metadata } from 'next';
import Link from 'next/link';
import { getSortedReleases } from '@/lib/getReleases';
import { IconLink } from '@/lib/icons';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';

  return {
    title: "Release Notes | Behind the Scenes of AGL's Latest Work",
    alternates: {
      canonical: `${baseUrl}/releases`,
    },
  };
}

export default async function ReleasesPage() {
  const releases = await getSortedReleases();

  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="font-heading text-h1 font-bold mb-8">Release Notes</h1>
      <p className="mb-4">
        What shipped, what changed, what&apos;s next. Built from the git log — no spin.
      </p>
      <div className="space-y-6">
        {releases.map((release) => (
          <div key={release.id} className="bg-white p-6 rounded-lg shadow border border-gray-100">
            <h2 className="font-heading text-h2 font-semibold mb-2">
              <Link href={`/releases/${release.id}`}>
                {release.title} <IconLink className="h-5 w-5 inline" />
              </Link>
            </h2>
            <p className="text-gray-600 mb-4">{release.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
