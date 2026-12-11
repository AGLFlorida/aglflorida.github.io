import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';

const postsDirectory = path.join(process.cwd(), 'src/content/blog');

// Define a TypeScript type for a blog post
export type BlogPost = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  image?: string;
  products?: string[];
};

// Fetch all blog posts and sort by date
export function getSortedPosts(): BlogPost[] {
  const fileNames = fs.readdirSync(postsDirectory);
  const today = new Date().toISOString().slice(0, 10);

  const allPosts = fileNames.map((fileName) => {
    const filePath = path.join(postsDirectory, fileName);
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { data } = matter(fileContents);

    return {
      slug: fileName.replace(/\.md$/, ''),
      title: data.title as string,
      date: data.date as string,
      excerpt: data.excerpt as string,
      image: data.image as string | undefined,
      products: data.products as string[] | undefined,
    };
  });

  return allPosts.filter((post) => post.date <= today).sort((a, b) => (a.date < b.date ? 1 : -1));
}

// Fetch a single blog post by slug
export async function getPostBySlug(
  slug: string,
): Promise<(BlogPost & { contentHtml: string }) | null> {
  const filePath = path.join(postsDirectory, `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;

  const fileContents = fs.readFileSync(filePath, 'utf8');

  const { data, content } = matter(fileContents);
  // Use remark-html's default sanitize: true (hast-util-sanitize) to strip
  // dangerous markup before this HTML is injected via dangerouslySetInnerHTML.
  const processedContent = await remark().use(html).process(content);
  const contentHtml = processedContent.toString();

  return {
    slug,
    title: data.title as string,
    date: data.date as string,
    excerpt: data.excerpt as string,
    image: data.image as string | undefined,
    contentHtml,
  };
}
