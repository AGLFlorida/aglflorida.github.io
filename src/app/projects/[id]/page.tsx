import type { ResolvingMetadata } from 'next';
import Link from 'next/link';
import { generateBreadcrumbSchemaForPath } from '@/lib/BreadcrumbSchema';
import { ExternalLinkItem } from '@/lib/ExternalLinkItem';
import { getProjectById, getSortedProjects } from '@/lib/getProjects';
import { jsonLdScript } from '@/lib/jsonLd';
import { metadataFactory } from '@/lib/metadata';
import { generateProjectSchema } from '@/lib/schema';

type Params = Promise<{ id: string }>;

export async function generateStaticParams() {
  const projects = await getSortedProjects();
  return projects.map((project) => ({ id: project.id }));
}

export async function generateMetadata({ params }: { params: Params }, parent: ResolvingMetadata) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    return metadataFactory('Projects', 'Project Not Found')(
      { params: Promise.resolve({ id }) },
      parent,
    );
  }

  return metadataFactory('Projects', project.title, {
    description: project.description,
  })({ params: Promise.resolve({ id }) }, parent);
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    return <div style={{ whiteSpace: 'pre' }}>Project Not Found</div>;
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://aglflorida.com';
  const url = `${baseUrl}/projects/${id}`;
  const projectSchema = generateProjectSchema(
    project.title,
    project.description,
    url,
    project.applicationCategory || 'MobileApplication',
    project.operatingSystem || 'iOS, Android',
  );
  const breadcrumbSchema = generateBreadcrumbSchemaForPath(`/projects/${id}`);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(projectSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbSchema) }}
      />
      <h1 className="font-heading text-h1 font-bold mb-8">{project.title}</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main Content Column */}
        <div className="w-full lg:w-2/3">
          <div className="bg-white p-6 rounded-lg shadow border border-gray-100 mb-8">
            <h2 className="font-heading text-h3 font-semibold mb-4">Overview</h2>
            <div
              className="prose max-w-none mb-6"
              dangerouslySetInnerHTML={{ __html: project.contentHtml }}
            />

            {project.features && (
              <>
                <h2 className="font-heading text-h3 font-semibold mb-4">Key Features</h2>
                <ul className="list-disc list-inside mb-6">
                  {project.features.map((feature) => (
                    <li key={feature} className="text-gray-600 mb-2">
                      {feature}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {project.technologies && (
              <>
                <h2 className="font-heading text-h3 font-semibold mb-4">Technologies Used</h2>
                <div className="flex flex-wrap gap-2 mb-6">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="bg-gray-100 px-3 py-1 rounded-full text-sm text-gray-700"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </>
            )}

            {project.links && (
              <div className="flex flex-wrap items-center gap-4">
                {project.links.map((link) => (
                  <ExternalLinkItem key={link.url} link={link} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Rail */}
        <div className="w-full lg:w-1/3">
          <div className="bg-white p-6 rounded-lg shadow border border-gray-100 sticky top-8">
            <h2 className="font-heading text-h3 font-semibold mb-4">All Projects</h2>
            <p className="text-gray-600 mb-4">
              Explore all of our projects and see the technology solutions we&apos;ve built.
            </p>
            <Link
              href="/projects"
              className="inline-block bg-gray-800 text-white px-6 py-3 rounded-lg hover:bg-gray-700 hover:shadow-md transition-all text-center font-semibold w-full"
            >
              View All Projects
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
