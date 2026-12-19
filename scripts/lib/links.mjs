// @ts-check

/** @param {string} html @returns {string[]} */
export function extractLinks(html) {
  /** @type {string[]} */
  const out = [];
  const re = /\s(?:href|src)="([^"]+)"|\ssrcset="([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[1]) out.push(m[1]);
    else for (const part of m[2].split(',')) {
      const candidate = part.trim().split(/\s+/)[0];
      if (candidate) out.push(candidate);
    }
  }
  return out;
}

/**
 * @param {{ file: string; html: string }[]} pages
 * @param {string} base  site base with a trailing slash, e.g. "/ada-test-base/"
 * @param {(distPath: string) => boolean} exists
 * @returns {string[]}
 */
export function findBrokenLinks(pages, base, exists) {
  /** @type {string[]} */
  const problems = [];
  for (const { file, html } of pages) {
    for (const raw of extractLinks(html)) {
      if (/^(https?:|mailto:|tel:|data:|#)/.test(raw)) continue;
      const path = raw.split(/[?#]/)[0];
      if (!path.startsWith('/')) {
        problems.push(`${file}: relative link ${raw}`);
        continue;
      }
      if (!path.startsWith(base)) {
        problems.push(`${file}: link outside base ${raw}`);
        continue;
      }
      const rel = path.slice(base.length);
      if (rel !== '' && !rel.endsWith('/') && !/\.[^/]+$/.test(rel)) {
        problems.push(`${file}: missing trailing slash ${raw}`);
        continue;
      }
      const target = rel === '' || rel.endsWith('/') ? `${rel}index.html` : rel;
      let decoded;
      try {
        decoded = decodeURIComponent(target);
      } catch {
        problems.push(`${file}: broken link ${raw}`);
        continue;
      }
      if (!exists(decoded)) problems.push(`${file}: broken link ${raw}`);
    }
  }
  return problems;
}
