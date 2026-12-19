import { describe, expect, it } from 'vitest';
import { groupResults, makeRecord, normalize } from '../../src/lib/search';
import { createSearcher } from '../../src/lib/searcher';

const records = [
  makeRecord('book', 'Повелитель Смерти', 'Цикл', '/books/povelitel-smerti/'),
  makeRecord('character', 'Леонхард', 'Повелитель Смерти · 21 год', '/books/povelitel-smerti/leonhard/'),
  makeRecord('character', 'Розария', 'Повелитель Смерти · 19 лет', '/books/povelitel-smerti/rozariya/'),
  makeRecord('person', 'Yoma (Yaamoori)', 'Художник', '/people/yoma/'),
  makeRecord('story', 'Когда падали звёзды', 'Рассказ', '/stories/#kogda-padali-zvezdy'),
];
const search = createSearcher(records);

describe('normalize', () => {
  it('lowercases, maps ё to е and strips punctuation', () => {
    expect(normalize("  «Ёлка», Д'Аборд!  ")).toBe('елка д аборд');
  });
});

describe('createSearcher', () => {
  it('finds a character by name regardless of case', () => {
    expect(search('леонхард')[0].url).toBe('/books/povelitel-smerti/leonhard/');
  });
  it('tolerates a typo', () => {
    expect(search('леонгард')[0].title).toBe('Леонхард');
  });
  it('treats ё and е as the same letter', () => {
    expect(search('звезды')[0].title).toBe('Когда падали звёзды');
  });
  it('finds people by pseudonym', () => {
    expect(search('yoma')[0].type).toBe('person');
  });
  it('puts a character before a photo shoot with the same title', () => {
    const s2 = createSearcher([
      makeRecord('cosplay', 'Леонхард', 'Фотосет · Aristel', '/cosplay/leonhard/', ['Леонхард']),
      makeRecord('character', 'Леонхард', 'Повелитель Смерти · 21 год', '/books/povelitel-smerti/leonhard/'),
    ]);
    expect(s2('леонхард')[0].type).toBe('character');
  });
  it('ignores one-letter queries', () => {
    expect(search('л')).toEqual([]);
  });
});

describe('groupResults', () => {
  it('groups by type in order of first appearance, with Russian labels', () => {
    const groups = groupResults([records[3], records[1], records[0], records[2]]);
    expect(groups.map((g) => g.label)).toEqual(['Люди', 'Персонажи', 'Книги']);
    expect(groups[1].items.map((i) => i.title)).toEqual(['Леонхард', 'Розария']);
  });
});
