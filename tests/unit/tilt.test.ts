import { describe, expect, it } from 'vitest';
import { tiltFromPointer } from '../../src/scripts/tilt';

const rect = { left: 100, top: 100, width: 200, height: 300 };

describe('tiltFromPointer', () => {
  it('is flat in the centre with the glint in the middle', () => {
    expect(tiltFromPointer(rect, 200, 250)).toEqual({ rx: 0, ry: 0, gx: 50, gy: 50 });
  });
  it('tilts fully at the top-left corner', () => {
    expect(tiltFromPointer(rect, 100, 100)).toEqual({ rx: 8, ry: -8, gx: 0, gy: 0 });
  });
  it('clamps pointers outside the element', () => {
    expect(tiltFromPointer(rect, 1000, 1000)).toEqual({ rx: -8, ry: 8, gx: 100, gy: 100 });
  });
});
