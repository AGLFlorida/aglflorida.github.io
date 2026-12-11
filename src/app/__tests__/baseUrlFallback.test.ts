import { generateMetadata as accessibility } from '../accessibility/page';
import { generateMetadata as people } from '../people/page';
import { generateMetadata as privacy } from '../privacy/page';
import { generateMetadata as security } from '../security/page';

describe('page metadata base URL fallback', () => {
  const originalEnv = process.env.NEXT_PUBLIC_BASE_URL;

  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_BASE_URL;
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_BASE_URL = originalEnv;
  });

  it.each([
    ['accessibility', accessibility],
    ['people', people],
    ['privacy', privacy],
    ['security', security],
  ])('%s emits an absolute canonical URL when the env var is unset', async (_name, generate) => {
    const metadata = await generate();

    expect(metadata.alternates?.canonical).toMatch(/^https:\/\//);
    expect(JSON.stringify(metadata)).not.toContain('undefined');
  });
});
