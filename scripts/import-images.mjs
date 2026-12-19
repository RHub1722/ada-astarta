// @ts-check
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { IMAGES, SOURCE_BASE } from './image-manifest.mjs';

const ROOT = new URL('../src/assets/', import.meta.url);
let downloaded = 0;
let present = 0;
/** @type {string[]} */
const failed = [];

for (const { source, dest } of IMAGES) {
  const target = new URL(dest, ROOT);
  try {
    if ((await stat(target)).size > 0) {
      present++;
      continue;
    }
  } catch {
    // not downloaded yet
  }
  const res = await fetch(SOURCE_BASE + source);
  if (!res.ok) {
    failed.push(`${dest}: HTTP ${res.status}`);
    continue;
  }
  await mkdir(new URL('.', target), { recursive: true });
  await writeFile(target, Buffer.from(await res.arrayBuffer()));
  downloaded++;
}

console.log(`downloaded ${downloaded}, already present ${present}, failed ${failed.length}`);
if (failed.length > 0) {
  console.error(failed.join('\n'));
  process.exit(1);
}
