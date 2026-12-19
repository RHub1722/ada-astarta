import { describe, expect, it } from 'vitest';
import { nextHeaderState } from '../../src/scripts/header';

describe('nextHeaderState', () => {
  it('always shows the header near the top', () => {
    expect(nextHeaderState(300, 40, 'hidden')).toBe('shown');
  });
  it('hides on scroll down and shows on scroll up', () => {
    expect(nextHeaderState(400, 460, 'shown')).toBe('hidden');
    expect(nextHeaderState(460, 400, 'hidden')).toBe('shown');
  });
  it('ignores tiny scroll jitter', () => {
    expect(nextHeaderState(400, 404, 'shown')).toBe('shown');
  });
});
