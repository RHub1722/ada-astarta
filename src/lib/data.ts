import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { byOrder, characterBookId, sortCharacters } from './content';

export type Book = CollectionEntry<'books'>;
export type Character = CollectionEntry<'characters'>;
export type Artwork = CollectionEntry<'artworks'>;
export type Shoot = CollectionEntry<'cosplay'>;
export type Person = CollectionEntry<'people'>;
export type Story = CollectionEntry<'stories'>;
export type Plan = CollectionEntry<'plans'>;
export type News = CollectionEntry<'news'>;

export async function getBooks(): Promise<Book[]> {
  return (await getCollection('books')).sort(byOrder);
}

export async function getBook(id: string): Promise<Book> {
  const book = await getEntry('books', id);
  if (!book) throw new Error(`Unknown book: ${id}`);
  return book;
}

export async function getCharacters(bookId?: string): Promise<Character[]> {
  const [books, all] = await Promise.all([getBooks(), getCollection('characters')]);
  const order = new Map(books.map((b) => [b.id, b.data.order]));
  return sortCharacters(all.filter((c) => !bookId || c.data.book.id === bookId), order);
}

export async function getPeopleList(): Promise<Person[]> {
  return (await getCollection('people')).sort((a, b) => a.data.name.localeCompare(b.data.name));
}

export async function getPeople(): Promise<Map<string, Person>> {
  return new Map((await getPeopleList()).map((p) => [p.id, p]));
}

export const getArtworks = async (): Promise<Artwork[]> => (await getCollection('artworks')).sort(byOrder);
export const getShoots = async (): Promise<Shoot[]> => (await getCollection('cosplay')).sort(byOrder);
export const getStories = async (): Promise<Story[]> => (await getCollection('stories')).sort(byOrder);
export const getPlans = async (): Promise<Plan[]> => (await getCollection('plans')).sort(byOrder);
export const getNews = async (): Promise<News[]> => (await getCollection('news')).sort(byOrder);

export const artworksOf = (list: Artwork[], characterId: string): Artwork[] =>
  list.filter((a) => a.data.characters.some((c) => c.id === characterId));
export const shootsOf = (list: Shoot[], characterId: string): Shoot[] =>
  list.filter((s) => s.data.characters.some((c) => c.id === characterId));
export const shootsOfBook = (list: Shoot[], bookId: string): Shoot[] =>
  list.filter((s) => s.data.characters.some((c) => characterBookId(c.id) === bookId));

let validation: Promise<void> | undefined;

/** Fails the build if any reference between collections points nowhere. Runs once per build. */
export function ensureValidContent(): Promise<void> {
  validation ??= validateContent();
  return validation;
}

async function validateContent(): Promise<void> {
  const [books, characters, people, artworks, shoots, news] = await Promise.all([
    getCollection('books'), getCollection('characters'), getCollection('people'),
    getCollection('artworks'), getCollection('cosplay'), getCollection('news'),
  ]);
  const bookIds = new Set(books.map((b) => b.id));
  const characterIds = new Set(characters.map((c) => c.id));
  const personIds = new Set(people.map((p) => p.id));
  const problems: string[] = [];
  const need = (ids: Set<string>, id: string, where: string) => {
    if (!ids.has(id)) problems.push(`${where} → ${id}`);
  };

  for (const b of books) need(personIds, b.data.coverArtist.id, `books/${b.id}.coverArtist`);
  for (const c of characters) {
    need(bookIds, c.data.book.id, `characters/${c.id}.book`);
    if (characterBookId(c.id) !== c.data.book.id) problems.push(`characters/${c.id}: id must start with "${c.data.book.id}/"`);
  }
  for (const a of artworks) {
    need(personIds, a.data.artist.id, `artworks/${a.id}.artist`);
    need(bookIds, a.data.book.id, `artworks/${a.id}.book`);
    for (const r of a.data.characters) need(characterIds, r.id, `artworks/${a.id}.characters`);
  }
  for (const s of shoots) {
    need(personIds, s.data.photographer.id, `cosplay/${s.id}.photographer`);
    for (const r of s.data.cosplayers) need(personIds, r.id, `cosplay/${s.id}.cosplayers`);
    for (const r of s.data.characters) need(characterIds, r.id, `cosplay/${s.id}.characters`);
  }
  for (const n of news) if (n.data.imageArtist) need(personIds, n.data.imageArtist.id, `news/${n.id}.imageArtist`);

  if (problems.length > 0) throw new Error(`Broken content references:\n${problems.join('\n')}`);
}
