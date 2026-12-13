/**
 * @jest-environment node
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';

// The dev server ignores _redirects, so the smoke tests cannot cover these
describe('public/_redirects', () => {
  // Normalized so line endings and column alignment do not affect matching
  const rules = readFileSync(path.join(process.cwd(), 'public/_redirects'), 'utf8')
    .split('\n')
    .map((line) => line.trim().split(/\s+/).join(' '));

  it.each(['/blog', '/blog/', '/blog/page', '/blog/page/'])(
    'permanently redirects %s to the first blog page',
    (from) => {
      expect(rules).toContain(`${from} /blog/page/1 301`);
    },
  );

  it.each([
    ['/products/fractional-cto', '/products/technical-executive'],
    ['/products/fractional-cto/', '/products/technical-executive'],
    ['/products/workflow-automation', '/products'],
    ['/products/workflow-automation/', '/products'],
  ])('permanently redirects the retired service %s to %s', (from, to) => {
    expect(rules).toContain(`${from} ${to} 301`);
  });
});
