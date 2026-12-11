#!/usr/bin/env tsx
/**
 * Scans src/ for smart-typography characters that commonly slip in via
 * autocorrect (curly quotes, en dash, ellipsis) and reports them as
 * GitHub Actions warning annotations. These are non-blocking.
 *
 * Bidirectional control characters are errors and fail the run, since they can
 * make code render differently than it runs.
 *
 * Em dash (—) and the copyright symbol (©) are intentionally allowed and
 * excluded from this check.
 */

import fs from 'node:fs';
import path from 'node:path';

const SRC_DIR = path.join(process.cwd(), 'src');
const BIDI_DIRS = ['src', 'scripts', 'tests', 'tools'];
const BIDI_CHARS = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/;

const SUSPECT_CHARS: Record<string, string> = {
  '\u2018': "left single quote (U+2018) - use a straight apostrophe (')",
  '\u2019': "right single quote (U+2019) - use a straight apostrophe (')",
  '\u201C': 'left double quote (U+201C) - use a straight quote (")',
  '\u201D': 'right double quote (U+201D) - use a straight quote (")',
  '\u2013': 'en dash (U+2013) - use a hyphen (-)',
  '\u2026': 'ellipsis (U+2026) - use "..."',
};

const IGNORED_DIRS = new Set(['node_modules', '.next', 'out']);
const TEXT_EXTENSIONS = new Set(['.ts', '.tsx', '.md', '.mdx', '.json', '.css', '.js', '.grit']);

function walk(dir: string, files: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, files);
    } else if (TEXT_EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }
  return files;
}

let warningCount = 0;

for (const file of walk(SRC_DIR)) {
  const relativePath = path.relative(process.cwd(), file);
  const lines = fs.readFileSync(file, 'utf8').split('\n');

  lines.forEach((line, index) => {
    for (const char of line) {
      const reason = SUSPECT_CHARS[char];
      if (reason) {
        warningCount += 1;
        console.log(`::warning file=${relativePath},line=${index + 1}::Found ${reason}`);
      }
    }
  });
}

if (warningCount === 0) {
  console.log('No smart-quote/dash/ellipsis characters found in src/.');
} else {
  console.log(`\nFound ${warningCount} suspect character(s) in src/. See warnings above.`);
}

let bidiCount = 0;

for (const dir of BIDI_DIRS) {
  for (const file of walk(path.join(process.cwd(), dir))) {
    const relativePath = path.relative(process.cwd(), file);
    fs.readFileSync(file, 'utf8')
      .split('\n')
      .forEach((line, index) => {
        if (BIDI_CHARS.test(line)) {
          bidiCount += 1;
          console.log(
            `::error file=${relativePath},line=${index + 1}::Found bidirectional control character`,
          );
        }
      });
  }
}

process.exit(bidiCount === 0 ? 0 : 1);
