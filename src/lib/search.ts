import Fuse from 'fuse.js';

export type SearchType = 'book' | 'character' | 'story' | 'cosplay' | 'person' | 'news';

export interface SearchRecord {
  type: SearchType;
  title: string;
  subtitle: string;
  url: string;
  titleNorm: string;
  terms: string;
}

export const TYPE_LABELS: Record<SearchType, string> = {
  book: 'Книги',
  character: 'Персонажи',
  story: 'Рассказы',
  cosplay: 'Косплей',
  person: 'Люди',
  news: 'Новости',
};

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»"'’.,:;!?()…—–-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function makeRecord(type: SearchType, title: string, subtitle: string, url: string, extra: string[] = []): SearchRecord {
  return { type, title, subtitle, url, titleNorm: normalize(title), terms: normalize([subtitle, ...extra].join(' ')) };
}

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
    const rank = (t: SearchType) => Object.keys(TYPE_LABELS).indexOf(t);
    const bucket = (score = 0) => Math.floor(score / 0.02);
    return fuse
      .search(q)
      .sort((a, b) => bucket(a.score) - bucket(b.score) || rank(a.item.type) - rank(b.item.type))
      .slice(0, limit)
      .map((r) => r.item);
  };
}

export function groupResults(items: SearchRecord[]): { type: SearchType; label: string; items: SearchRecord[] }[] {
  const groups = new Map<SearchType, SearchRecord[]>();
  for (const item of items) {
    const list = groups.get(item.type) ?? [];
    list.push(item);
    groups.set(item.type, list);
  }
  return [...groups].map(([type, list]) => ({ type, label: TYPE_LABELS[type], items: list }));
}
