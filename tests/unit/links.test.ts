import { describe, expect, it } from 'vitest';
import { extractLinks, findBrokenLinks } from '../../scripts/lib/links.mjs';

describe('extractLinks', () => {
  it('collects href, src and every srcset candidate in document order', () => {
    expect(extractLinks('<a href="/b/x/">x</a><img src="/b/a.webp" srcset="/b/a-1.webp 1x, /b/a-2.webp 2x">')).toEqual([
      '/b/x/', '/b/a.webp', '/b/a-1.webp', '/b/a-2.webp',
    ]);
  });
});

describe('findBrokenLinks', () => {
  const exists = (p: string) => ['index.html', 'books/index.html', '_astro/a.css'].includes(p);

  it('accepts internal links inside the base and skips external ones', () => {
    const html = '<a href="/b/books/">x</a><link href="/b/_astro/a.css"><a href="https://x.y">e</a><a href="#top">t</a><a href="mailto:a@b.c">m</a>';
    expect(findBrokenLinks([{ file: 'index.html', html }], '/b/', exists)).toEqual([]);
  });

  it('reports missing pages and links that forgot the base', () => {
    const html = '<a href="/b/stories/">x</a><a href="/books/">y</a>';
    expect(findBrokenLinks([{ file: 'index.html', html }], '/b/', exists)).toEqual([
      'index.html: broken link /b/stories/',
      'index.html: link outside base /books/',
    ]);
  });

  it('reports a page link without a trailing slash but accepts files', () => {
    const html = '<a href="/b/books">x</a><link href="/b/_astro/a.css">';
    expect(findBrokenLinks([{ file: 'index.html', html }], '/b/', exists)).toEqual([
      'index.html: missing trailing slash /b/books',
    ]);
  });

  it('reports a malformed percent-encoding as a broken link instead of throwing', () => {
    const html = '<a href="/b/%E0%A4%A/">x</a>';
    expect(findBrokenLinks([{ file: 'index.html', html }], '/b/', exists)).toEqual([
      'index.html: broken link /b/%E0%A4%A/',
    ]);
  });
});
