// @ts-check
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { findBrokenLinks } from './lib/links.mjs';

const BASE = '/ada-test-base/';
execSync('npx astro build', {
  stdio: 'inherit',
  env: { ...process.env, BASE_PATH: BASE.slice(0, -1), SITE_URL: 'http://localhost' },
});

/** @param {string} dir @returns {string[]} */
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]));

const pages = walk('dist')
  .filter((f) => f.endsWith('.html'))
  .map((f) => ({ file: relative('dist', f).replaceAll('\\', '/'), html: readFileSync(f, 'utf8') }));
const problems = findBrokenLinks(pages, BASE, (p) => existsSync(join('dist', p)));

if (problems.length > 0) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} broken links`);
  process.exit(1);
}
console.log(`Checked ${pages.length} pages with base ${BASE}: no broken links. Run "npm run build" again before previewing.`);
