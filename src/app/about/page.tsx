import type { Metadata } from 'next';
import Image from 'next/image';
import { IconLinkedIn } from '@/lib/icons';
import { generateOpenGraphMetadata, generateTwitterMetadata } from '@/lib/metadata';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';
  const title = 'About Us | AGL Consulting LLC';
  const description =
    'AGL provides hands-on technical executive leadership, 1:1 coaching for developers and new managers, and AI velocity training for software teams.';

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}/about`,
    },
    openGraph: generateOpenGraphMetadata(title, description, `${baseUrl}/about`),
    twitter: generateTwitterMetadata(title, description),
  };
}

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto py-8">
      <h1 className="font-heading text-h1 font-bold mb-8">About AGL Consulting</h1>
      <div className="grid gap-8 md:grid-cols-[16rem_1fr]">
        <figure>
          <Image
            src="/people/brandon.jpg"
            alt="Brandon Shoop"
            width={256}
            height={256}
            loading="eager"
            className="h-64 w-64 rounded-sm object-cover"
          />
          <figcaption className="mt-2 text-sm">
            <span className="block font-semibold">Brandon Shoop</span>
            Managing Partner
          </figcaption>
        </figure>
        <div className="panel prose max-w-none">
          <p>
            AGL provides hands-on technical executive leadership. We coach software developers and
            entry-level managers 1:1, and we teach teams to use AI to increase velocity through code
            structure and context that AI can work from.
          </p>

          <p>
            AGL was founded in early 2025 and is led by engineering leaders with experience building
            and scaling platforms at companies including TeamSnap and Boats Group. We bring that
            background to the people and teams we work with: career growth, architecture and tooling
            decisions, and the practical use of AI in daily development.
          </p>

          <p>
            We work with individuals who want to grow and with teams that want to move faster.
            Decisions stay with you; we provide the guidance and do the hands-on work to get there.
          </p>

          <p className="mt-6">
            <a
              href="https://www.linkedin.com/company/agl-consulting-llc/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2"
            >
              Connect with us on LinkedIn
              <IconLinkedIn className="h-4 w-4 shrink-0" />
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
