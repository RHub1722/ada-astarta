import { describe, expect, it } from 'vitest';
import { resolveMotion } from '../../src/lib/motion';

describe('resolveMotion', () => {
  it('follows the system setting when the visitor chose nothing', () => {
    expect(resolveMotion(false, null)).toBe(true);
    expect(resolveMotion(true, null)).toBe(false);
  });
  it('lets an explicit choice win over the system setting', () => {
    expect(resolveMotion(true, 'on')).toBe(true);
    expect(resolveMotion(false, 'off')).toBe(false);
  });
});
