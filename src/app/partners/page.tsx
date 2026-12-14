import type { Metadata } from 'next';
import Image from 'next/image';
import { getPartners } from '@/lib/getPartners';
import { generateOpenGraphMetadata, generateTwitterMetadata } from '@/lib/metadata';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';
  const title = 'Partners | AGL Consulting LLC';
  const description = "We're selective about who we send clients to. These are the ones we trust.";

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}/partners`,
    },
    openGraph: generateOpenGraphMetadata(title, description, `${baseUrl}/partners`),
    twitter: generateTwitterMetadata(title, description),
  };
}

const EXTERNAL_LINK_REL = 'noopener noreferrer nofollow sponsored';

export default function PartnersPage() {
  const partners = getPartners();

  return (
    <div className="py-8">
      <h1 className="font-heading text-h1 font-bold mb-8">Our Partners</h1>
      <p className="mb-8 text-gray-600">
        We&apos;re selective about who we send clients to. These are the ones we trust.
      </p>
      <div className="max-w-3xl space-y-8">
        {partners.length === 0 ? (
          <p className="text-gray-500">No partners listed yet.</p>
        ) : (
          partners.map((partner) => (
            <a
              key={partner.id}
              href={partner.url}
              target="_blank"
              rel={EXTERNAL_LINK_REL}
              className="panel flex flex-col gap-4 pb-2 transition hover:bg-mist sm:flex-row sm:items-center sm:gap-6"
            >
              <div className="flex-shrink-0 w-[211px] h-[87px] relative">
                <Image
                  src={partner.logo}
                  alt={partner.title}
                  fill
                  className="object-contain object-left"
                  unoptimized={partner.logo.startsWith('http')}
                />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-heading text-h3 font-semibold mb-2">{partner.title}</h2>
                <p className="text-gray-600">{partner.description}</p>
              </div>
            </a>
          ))
        )}
      </div>
    </div>
  );
}
