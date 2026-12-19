function splitSuffix(path: string): [string, string] {
  const i = path.search(/[?#]/);
  return i === -1 ? [path, ''] : [path.slice(0, i), path.slice(i)];
}

/** Joins the site base with a path. Page paths get a trailing slash, file paths do not. */
export function joinBase(base: string, path: string): string {
  const root = base.endsWith('/') ? base : `${base}/`;
  const [rawPath, suffix] = splitSuffix(path.replace(/^\/+/, ''));
  if (rawPath === '') return `${root}${suffix}`;
  const isFile = /\.[a-z0-9]+$/i.test(rawPath);
  const normalized = isFile || rawPath.endsWith('/') ? rawPath : `${rawPath}/`;
  return `${root}${normalized}${suffix}`;
}

export const url = (path: string): string => joinBase(import.meta.env.BASE_URL, path);

export const routes = {
  home: () => url('/'),
  about: () => url('/about/'),
  books: () => url('/books/'),
  book: (bookId: string) => url(`/books/${bookId}/`),
  /** Character ids look like "<book>/<slug>", so the dossier lives inside its book. */
  character: (characterId: string) => url(`/books/${characterId}/`),
  characters: () => url('/characters/'),
  stories: () => url('/stories/'),
  gallery: () => url('/gallery/'),
  cosplay: () => url('/cosplay/'),
  shoot: (shootId: string) => url(`/cosplay/${shootId}/`),
  person: (personId: string) => url(`/people/${personId}/`),
  news: () => url('/news/'),
  contacts: () => url('/contacts/'),
  searchIndex: () => url('/search-index.json'),
};
