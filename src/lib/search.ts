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

/** Result order for near-equal scores: books and characters before photo shoots and the rest. */
export const TYPE_ORDER = Object.keys(TYPE_LABELS) as SearchType[];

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

export function groupResults(items: SearchRecord[]): { type: SearchType; label: string; items: SearchRecord[] }[] {
  const groups = new Map<SearchType, SearchRecord[]>();
  for (const item of items) {
    const list = groups.get(item.type) ?? [];
    list.push(item);
    groups.set(item.type, list);
  }
  return [...groups].map(([type, list]) => ({ type, label: TYPE_LABELS[type], items: list }));
}
