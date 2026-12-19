import { describe, expect, it } from 'vitest';
import { stepIndex } from '../../src/scripts/lightbox';

describe('stepIndex', () => {
  it('moves forward and wraps around', () => {
    expect(stepIndex(0, 3, 1)).toBe(1);
    expect(stepIndex(2, 3, 1)).toBe(0);
  });
  it('moves backward and wraps around', () => {
    expect(stepIndex(0, 3, -1)).toBe(2);
  });
});
