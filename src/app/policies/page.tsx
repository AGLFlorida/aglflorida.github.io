import type { Metadata } from 'next';
import Link from 'next/link';
import { getPolicies } from '@/lib/getPolicies';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';

  return {
    title: 'Policies | How AGL Works with Clarity and Care',
    alternates: {
      canonical: `${baseUrl}/policies`,
    },
  };
}

export default async function PoliciesPage() {
  const policies = await getPolicies();
  const apps = [...new Set(policies.map((policy) => policy.app))];

  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="font-heading text-h1 font-bold mb-8">Policies</h1>
      <p className="mb-4">How AGL Works with Clarity and Care.</p>
      <div className="grid gap-8 mt-8 sm:grid-cols-2">
        {apps.map((app) => (
          <section key={app} className="panel">
            <h2 className="font-heading text-h3 font-semibold mb-3">{app}</h2>
            <ul className="space-y-2">
              {policies
                .filter((policy) => policy.app === app)
                .map((policy) => (
                  <li key={policy.id}>
                    <Link
                      href={`/policies/${policy.id}`}
                      className="text-brand hover:text-brand-dark"
                    >
                      <span className="sr-only">{app} </span>
                      {policy.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
