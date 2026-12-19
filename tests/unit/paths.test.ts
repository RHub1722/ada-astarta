import { describe, expect, it } from 'vitest';
import { joinBase, routes } from '../../src/lib/paths';

describe('joinBase', () => {
  it('adds a trailing slash to page paths', () => {
    expect(joinBase('/', '/books')).toBe('/books/');
    expect(joinBase('/', 'books/povelitel-smerti')).toBe('/books/povelitel-smerti/');
  });

  it('keeps file paths without a trailing slash', () => {
    expect(joinBase('/', '/search-index.json')).toBe('/search-index.json');
    expect(joinBase('/', 'bg/curtain.webp')).toBe('/bg/curtain.webp');
  });

  it('prefixes a sub-path base with or without its trailing slash', () => {
    expect(joinBase('/ada-astarta/', '/books/')).toBe('/ada-astarta/books/');
    expect(joinBase('/ada-astarta', 'books')).toBe('/ada-astarta/books/');
  });

  it('returns the base itself for the root path', () => {
    expect(joinBase('/ada-astarta/', '/')).toBe('/ada-astarta/');
    expect(joinBase('/', '')).toBe('/');
  });

  it('keeps the hash and query after the trailing slash', () => {
    expect(joinBase('/', '/stories#vdova-grafa')).toBe('/stories/#vdova-grafa');
    expect(joinBase('/', '/books/?x=1')).toBe('/books/?x=1');
  });
});

describe('routes', () => {
  it('builds a nested dossier route from a character id', () => {
    expect(routes.character('povelitel-smerti/leonhard')).toBe('/books/povelitel-smerti/leonhard/');
  });

  it('builds shoot, person and search index routes', () => {
    expect(routes.shoot('ayzek')).toBe('/cosplay/ayzek/');
    expect(routes.person('aristel')).toBe('/people/aristel/');
    expect(routes.searchIndex()).toBe('/search-index.json');
  });
});
