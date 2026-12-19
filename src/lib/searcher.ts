import Fuse from 'fuse.js';
import { normalize, type SearchRecord, type SearchType, TYPE_ORDER } from './search';

/** Fuse.js lives in its own module so the client loads it only when the search opens. */
export function createSearcher(records: SearchRecord[]): (query: string, limit?: number) => SearchRecord[] {
  const fuse = new Fuse(records, {
    keys: [
      { name: 'titleNorm', weight: 2 },
      { name: 'terms', weight: 1 },
    ],
    threshold: 0.34,
    ignoreLocation: true,
    minMatchCharLength: 2,
    includeScore: true,
  });
  return (query, limit = 24) => {
    const q = normalize(query);
    if (q.length < 2) return [];
    // Near-equal scores are ordered by type (books and characters before photo shoots), so that an
    // exact name hit opens the dossier rather than a shoot that merely shares the name.
    const rank = (t: SearchType) => TYPE_ORDER.indexOf(t);
    const bucket = (score = 0) => Math.floor(score / 0.02);
    return fuse
      .search(q)
      .sort((a, b) => bucket(a.score) - bucket(b.score) || rank(a.item.type) - rank(b.item.type))
      .slice(0, limit)
      .map((r) => r.item);
  };
}
