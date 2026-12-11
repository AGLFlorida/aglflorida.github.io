/**
 * @jest-environment node
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.join(__dirname, '..', '..', '..');
const TSX = path.join(ROOT, 'node_modules', '.bin', 'tsx');
const GET_POSTS = path.join(ROOT, 'src', 'lib', 'getPosts.ts');

// Runs outside Jest so the real ESM markdown pipeline is used
const SCRIPT = `
  const { getPostBySlug } = require(${JSON.stringify(GET_POSTS)});
  getPostBySlug('unsafe').then((post) => process.stdout.write(post.contentHtml));
`;

const POST = `---
title: Unsafe
---

Ordinary text

<script>alert(1)</script>

<img src="x" onerror="alert(1)">
`;

describe('getPostBySlug sanitization', () => {
  let workDir: string;

  beforeEach(() => {
    workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'posts-'));
    const postsDir = path.join(workDir, 'src', 'content', 'blog');
    fs.mkdirSync(postsDir, { recursive: true });
    fs.writeFileSync(path.join(postsDir, 'unsafe.md'), POST);
  });

  afterEach(() => {
    fs.rmSync(workDir, { recursive: true, force: true });
  });

  it('strips executable markup from rendered posts', () => {
    const contentHtml = execFileSync(TSX, ['-e', SCRIPT], { cwd: workDir, encoding: 'utf8' });

    expect(contentHtml).toContain('Ordinary text');
    expect(contentHtml).not.toContain('<script');
    expect(contentHtml).not.toContain('onerror');
  });
});
