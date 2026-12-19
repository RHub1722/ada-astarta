import { describe, expect, it } from 'vitest';
import { isVisible } from '../../src/scripts/filter';

describe('isVisible', () => {
  it('shows everything when every group is "all"', () => {
    expect(isVisible({ book: ['a'], artist: ['x'] }, { book: 'all', artist: 'all' })).toBe(true);
  });
  it('requires a match in every group', () => {
    expect(isVisible({ book: ['a'], artist: ['x'] }, { book: 'a', artist: 'y' })).toBe(false);
    expect(isVisible({ book: ['a'], artist: ['x'] }, { book: 'a', artist: 'x' })).toBe(true);
  });
  it('matches any of several values of an item', () => {
    expect(isVisible({ book: ['a', 'b'] }, { book: 'b' })).toBe(true);
  });
  it('hides items that have no value for a filtered group', () => {
    expect(isVisible({}, { book: 'a' })).toBe(false);
  });
});
