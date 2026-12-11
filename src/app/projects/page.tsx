import type { Metadata } from 'next';
import Link from 'next/link';
import { generateBreadcrumbSchemaForPath } from '@/lib/BreadcrumbSchema';
import { ExternalLinkItem } from '@/lib/ExternalLinkItem';
import { getSortedProjects } from '@/lib/getProjects';
import { IconLink } from '@/lib/icons';
import { jsonLdScript } from '@/lib/jsonLd';
import { generateOpenGraphMetadata, generateTwitterMetadata } from '@/lib/metadata';

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';
  const title = 'Projects | Practical Tech with Real-World Impact';
  const description =
    "Things we're building. Some shipping, some experimental — all worth the effort.";

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}/projects`,
    },
    openGraph: generateOpenGraphMetadata(title, description, `${baseUrl}/projects`),
    twitter: generateTwitterMetadata(title, description),
  };
}

export default async function ProjectsPage() {
  const projects = await getSortedProjects();
  const breadcrumbSchema = generateBreadcrumbSchemaForPath('/projects');

  return (
    <div className="py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbSchema) }}
      />
      <h1 className="font-heading text-h1 font-bold mb-8">Projects</h1>
      <p className="mb-4">
        Things we&apos;re building. Some shipping, some experimental — all worth the effort.
      </p>
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-2/3">
          <div className="space-y-6">
            {projects.map((project) => (
              <div
                key={project.id}
                className="bg-white p-6 rounded-lg shadow border border-gray-100"
              >
                <h2 className="font-heading text-h2 font-semibold mb-2">
                  <Link href={`/projects/${project.id}`}>
                    {project.title} <IconLink className="h-5 w-5 inline" />
                  </Link>
                </h2>
                <p className="text-gray-600 mb-4">{project.description}</p>
                <div className="flex flex-wrap items-center gap-4">
                  {project.links?.map((link) => (
                    <ExternalLinkItem key={link.url} link={link} compact />
                  ))}
                  {/* <Link
                    href={`/projects/${project.id}`}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Details {'\u2192'}
                  </Link> */}
                </div>
              </div>
            ))}
          </div>
        </div>
        <aside className="w-full lg:w-1/3">
          <div className="bg-white p-6 rounded-lg shadow border border-gray-100 sticky top-8">
            <h2 className="font-heading text-h3 font-semibold mb-4">Company Blog</h2>
            <p className="text-gray-600 mb-4">Ideas, updates, and practical tech from the team.</p>
            <Link
              href="/blog/page/1"
              className="inline-block bg-gray-800 text-white px-6 py-3 rounded-lg hover:bg-gray-700 hover:shadow-md transition-all text-center font-semibold w-full"
            >
              Read the blog
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
