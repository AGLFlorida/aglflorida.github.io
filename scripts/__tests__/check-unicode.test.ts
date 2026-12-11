/**
 * @jest-environment node
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.join(__dirname, '..', '..');
const TSX = path.join(ROOT, 'node_modules', '.bin', 'tsx');
const SCRIPT = path.join(ROOT, 'scripts', 'check-unicode.ts');

describe('check-unicode', () => {
  let workDir: string;

  beforeEach(() => {
    workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-unicode-'));
    for (const dir of ['src', 'scripts', 'tests', 'tools']) {
      fs.mkdirSync(path.join(workDir, dir));
    }
  });

  afterEach(() => {
    fs.rmSync(workDir, { recursive: true, force: true });
  });

  const run = (file: string, contents: string) => {
    fs.writeFileSync(path.join(workDir, file), contents);
    return spawnSync(TSX, [SCRIPT], { cwd: workDir, encoding: 'utf8' }).status;
  };

  it.each(['src', 'scripts', 'tests', 'tools'])(
    'fails on a bidi control character in %s',
    (dir) => {
      expect(run(`${dir}/bad.ts`, '// \u202E\n')).toBe(1);
    },
  );

  it('passes when there are only smart typography warnings', () => {
    expect(run('src/warn.ts', '// \u2026\n')).toBe(0);
  });
});
