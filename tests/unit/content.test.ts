import { describe, expect, it } from 'vitest';
import {
  ANON_LABEL, characterBookId, characterMeta, characterSlug, cosplayerCredits, cosplayerHeading,
  joinRu, neighbors, paragraphs, portraitFor, progressText, sortCharacters,
} from '../../src/lib/content';

describe('progressText', () => {
  it('joins a volume label with its status', () => {
    expect(progressText({ label: '1 том', status: 'done' })).toBe('1 том — закончен');
  });
  it('capitalises the status when there is no label', () => {
    expect(progressText({ status: 'in-progress' })).toBe('В процессе');
  });
});

describe('character ids', () => {
  it('splits "<book>/<slug>" ids', () => {
    expect(characterSlug('povelitel-smerti/leonhard')).toBe('leonhard');
    expect(characterBookId('povelitel-smerti/leonhard')).toBe('povelitel-smerti');
  });
  it('builds the age · role line and skips missing parts', () => {
    expect(characterMeta({ age: '21 год', role: 'Повелитель Смерти' })).toBe('21 год · Повелитель Смерти');
    expect(characterMeta({ role: 'раб' })).toBe('раб');
    expect(characterMeta({})).toBe('');
  });
  it('adds the race only for the dossier', () => {
    const d = { age: '21 год', race: 'человек', role: 'Повелитель Смерти' };
    expect(characterMeta(d)).toBe('21 год · Повелитель Смерти');
    expect(characterMeta(d, true)).toBe('21 год · человек · Повелитель Смерти');
    expect(characterMeta({ race: 'вампир' }, true)).toBe('вампир');
  });
  it('splits a multi-line text into paragraphs', () => {
    expect(paragraphs('Первый абзац.\n\nВторой\nабзац.\n')).toEqual(['Первый абзац.', 'Второй\nабзац.']);
    expect(paragraphs(undefined)).toEqual([]);
  });
});

describe('ordering', () => {
  const c = (id: string, order: number) => ({ id, data: { order } });
  it('sorts characters by book order, then by their own order', () => {
    const sorted = sortCharacters([c('a/x', 1), c('b/y', 2), c('b/z', 1)], new Map([['a', 2], ['b', 1]]));
    expect(sorted.map((x) => x.id)).toEqual(['b/z', 'b/y', 'a/x']);
  });
  it('finds previous and next neighbours', () => {
    const list = [c('a', 1), c('b', 2), c('c', 3)];
    expect(neighbors(list, 'b')).toEqual({ prev: list[0], next: list[2] });
    expect(neighbors(list, 'a').prev).toBeUndefined();
    expect(neighbors(list, 'zzz')).toEqual({});
  });
});

describe('portraitFor', () => {
  const art = (order: number, kind: 'illustration' | 'merch', ids: string[]) =>
    ({ data: { order, kind, characters: ids.map((id) => ({ id })) } });
  it('prefers a solo illustration and ignores merch', () => {
    const duo = art(1, 'illustration', ['b/gao', 'b/ryuo']);
    const merch = art(0, 'merch', ['b/gao']);
    const solo = art(5, 'illustration', ['b/gao']);
    expect(portraitFor('b/gao', [duo, merch, solo])).toBe(solo);
    expect(portraitFor('b/ryuo', [duo, merch, solo])).toBe(duo);
    expect(portraitFor('b/none', [duo, merch, solo])).toBeUndefined();
  });
});

describe('credits', () => {
  it('joins Russian lists with "и"', () => {
    expect(joinRu([])).toBe('');
    expect(joinRu(['A'])).toBe('A');
    expect(joinRu(['A', 'B'])).toBe('A и B');
    expect(joinRu(['A', 'B', 'C'])).toBe('A, B и C');
  });
  it('lists named cosplayers first, then anonymous ones without a person id', () => {
    expect(cosplayerCredits([{ id: 'aristel', name: 'Aristel' }], 1)).toEqual([
      { label: 'Aristel', personId: 'aristel' },
      { label: ANON_LABEL },
    ]);
  });
  it('uses the plural heading for several cosplayers', () => {
    expect(cosplayerHeading(1)).toBe('Косплей');
    expect(cosplayerHeading(2)).toBe('Косплееры');
  });
});
