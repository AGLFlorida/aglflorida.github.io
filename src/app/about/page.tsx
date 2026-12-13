import type { Metadata } from 'next';
import { IconLinkedIn } from '@/lib/icons';
import { generateOpenGraphMetadata, generateTwitterMetadata } from '@/lib/metadata';
import { SiteInfoNav } from '@/lib/SiteInfoNav';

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
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,11rem)_1fr] gap-8">
        {/* Main content first in DOM for correct heading order (h1 before h2); order on md puts sidebar left (narrow column). */}
        <div className="min-w-0 md:order-2">
          <h1 className="font-heading text-h1 font-bold mb-8">About AGL Consulting</h1>
          <div className="bg-white p-6 rounded-lg shadow border border-gray-100 prose max-w-none">
            <p>
              AGL provides hands-on technical executive leadership. We coach software developers and
              entry-level managers 1:1, and we teach teams to use AI to increase velocity through
              code structure and context that AI can work from.
            </p>

            <p>
              AGL was founded in early 2025 and is led by engineering leaders with experience
              building and scaling platforms at companies including TeamSnap and Boats Group. We
              bring that background to the people and teams we work with: career growth,
              architecture and tooling decisions, and the practical use of AI in daily development.
            </p>

            <p>
              We work with individuals who want to grow and with teams that want to move faster.
              Decisions stay with you; we provide the guidance and do the hands-on work to get
              there.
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
        <aside className="md:sticky md:top-4 md:self-start md:order-1">
          <SiteInfoNav currentPath="/about" />
        </aside>
      </div>
    </div>
  );
}
