import fs from 'node:fs';
import path from 'node:path';
import { remark } from 'remark';
import html from 'remark-html';

const policiesDirectory = path.join(process.cwd(), 'src/content/policies');

export type Policy = {
  id: string;
  app: string;
  title: string;
  content: string;
};

const APP_NAMES: Record<string, string> = {
  'n-back': 'Dual N-Back',
  'recall-kit': 'RecallKit',
  swoleapp: 'SwoleApp',
  vesselog: 'VesseLog',
};

const DOCUMENT_NAMES: Record<string, string> = {
  policy: 'Privacy Policy',
  'policy-sp': 'Privacy Policy (Spanish)',
  'age-suitability': 'Age Suitability',
};

// File names follow '<app>-<document>'
function describePolicy(id: string) {
  const prefix = Object.keys(APP_NAMES).find((key) => id.startsWith(`${key}-`));
  const document = prefix ? id.slice(prefix.length + 1) : id;

  return {
    app: prefix ? APP_NAMES[prefix] : 'Other',
    title:
      DOCUMENT_NAMES[document] ||
      document
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' '),
  };
}

export async function getPolicies(): Promise<Policy[]> {
  const fileNames = fs.readdirSync(policiesDirectory);
  return Promise.all(
    fileNames.map(async (fileName) => {
      const id = fileName.replace(/\.md$/, '');
      const fullPath = path.join(policiesDirectory, fileName);
      const fileContents = fs.readFileSync(fullPath, 'utf8');

      const processedContent = await remark().use(html).process(fileContents);

      return {
        id,
        ...describePolicy(id),
        content: processedContent.toString(),
      };
    }),
  );
}

export async function getPolicyById(id: string): Promise<Policy | null> {
  try {
    const fullPath = path.join(policiesDirectory, `${id}.md`);
    const fileContents = fs.readFileSync(fullPath, 'utf8');

    const processedContent = await remark().use(html).process(fileContents);

    return {
      id,
      ...describePolicy(id),
      content: processedContent.toString(),
    };
  } catch {
    return null;
  }
}
