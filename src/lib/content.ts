export type ProgressStatus = 'done' | 'in-progress' | 'planned';

export const STATUS_TEXT: Record<ProgressStatus, string> = {
  done: 'закончен',
  'in-progress': 'в процессе',
  planned: 'планируется',
};
export const KIND_TEXT = { cycle: 'Цикл', standalone: 'Однотомник' } as const;
export const ROLE_TEXT = { artist: 'Художник', cosplayer: 'Косплеер', photographer: 'Фотограф' } as const;
export const ANON_LABEL = 'участник, пожелавший остаться анонимным';

export function progressText(p: { label?: string; status: ProgressStatus }): string {
  const status = STATUS_TEXT[p.status];
  return p.label ? `${p.label} — ${status}` : status.charAt(0).toUpperCase() + status.slice(1);
}

export function characterSlug(id: string): string {
  const parts = id.split('/');
  return parts[parts.length - 1];
}

export function characterBookId(id: string): string {
  return id.split('/')[0];
}

/** "age · role" for cards and search; the dossier passes `withRace` for "age · race · role". */
export function characterMeta(d: { age?: string; race?: string; role?: string }, withRace = false): string {
  return [d.age, withRace ? d.race : undefined, d.role].filter(Boolean).join(' · ');
}

/** Paragraphs of a multi-line text field (blank lines separate paragraphs). */
export function paragraphs(text: string | undefined): string[] {
  return (text ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
}

export function byOrder<T extends { data: { order: number } }>(a: T, b: T): number {
  return a.data.order - b.data.order;
}

export function sortCharacters<T extends { id: string; data: { order: number } }>(
  list: T[],
  bookOrder: Map<string, number>,
): T[] {
  const rank = (x: T) => bookOrder.get(characterBookId(x.id)) ?? Number.MAX_SAFE_INTEGER;
  return [...list].sort((a, b) => rank(a) - rank(b) || a.data.order - b.data.order);
}

export function neighbors<T extends { id: string }>(list: T[], id: string): { prev?: T; next?: T } {
  const i = list.findIndex((x) => x.id === id);
  if (i === -1) return {};
  return { prev: list[i - 1], next: list[i + 1] };
}

interface ArtLike {
  data: { order: number; kind: 'illustration' | 'merch'; characters: { id: string }[] };
}

/** Portrait for a character card: a solo illustration if there is one, otherwise any illustration with them. */
export function portraitFor<T extends ArtLike>(characterId: string, artworks: T[]): T | undefined {
  const own = artworks
    .filter((a) => a.data.kind === 'illustration' && a.data.characters.some((c) => c.id === characterId))
    .sort(byOrder);
  return own.find((a) => a.data.characters.length === 1) ?? own[0];
}

export function joinRu(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} и ${items[items.length - 1]}`;
}

export interface Credit {
  label: string;
  personId?: string;
}

export function cosplayerCredits(named: { id: string; name: string }[], anonymous: number): Credit[] {
  return [
    ...named.map((p) => ({ label: p.name, personId: p.id })),
    ...Array.from({ length: anonymous }, () => ({ label: ANON_LABEL })),
  ];
}

export function cosplayerHeading(count: number): string {
  return count > 1 ? 'Косплееры' : 'Косплей';
}
