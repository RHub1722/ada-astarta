import { describe, expect, it } from 'vitest';
import { LACE, laceFrame, swagPairs, swagPath, tasselXs } from '../../src/lib/lace';

const times = (from: number, to: number, step = 0.01) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);

describe('lace geometry', () => {
  it('hangs twelve swags across the full width, in pairs around the centre', () => {
    expect(swagPairs).toHaveLength(LACE.N / 2);
    expect(swagPairs.flat().sort((a, b) => a - b)).toEqual(Array.from({ length: LACE.N }, (_, i) => i));
    expect(swagPath(0, LACE.DEPTH)).toBe(`M0 ${LACE.Y} Q17.5 ${LACE.Y + 2 * LACE.DEPTH} 35 ${LACE.Y}`);
    expect(swagPath(LACE.N - 1, LACE.DEPTH).endsWith(`${LACE.W} ${LACE.Y}`)).toBe(true);
  });
  it('puts a tassel at every meeting point of two swags but the centre, where the star hangs', () => {
    expect(tasselXs).toHaveLength(LACE.N - 2);
    expect(tasselXs).not.toContain(LACE.W / 2);
    expect(Math.min(...tasselXs)).toBeGreaterThan(0);
    expect(Math.max(...tasselXs)).toBeLessThan(LACE.W);
  });
});

describe('laceFrame', () => {
  it('starts empty', () => {
    const f = laceFrame(0);
    expect(f.line).toBe(0);
    expect(f.swags.every((d) => d === 0)).toBe(true);
    expect(f.swagOpacity.every((o) => o === 0)).toBe(true);
    expect(f.tassels.every((s) => s === 0)).toBe(true);
    expect(f.thread).toBe(0);
    expect(f.star.opacity).toBe(0);
  });

  it('is complete and still from 6 s on', () => {
    for (const t of [LACE.DRAW, 7, 60]) {
      expect(laceFrame(t)).toEqual({
        line: 1,
        swags: Array(LACE.N / 2).fill(LACE.DEPTH),
        swagOpacity: Array(LACE.N / 2).fill(1),
        tassels: Array(LACE.N / 2 - 1).fill(1),
        thread: LACE.THREAD,
        star: { scale: 1, rotate: 0, opacity: 1 },
        glow: 0,
        swing: 0,
      });
    }
  });

  it('runs into the end state without a jump, the pendant crossing the middle as the idle sway begins', () => {
    const near = laceFrame(LACE.DRAW - 0.001);
    expect(near.line).toBe(1);
    near.swags.forEach((d) => expect(d).toBeCloseTo(LACE.DEPTH, 2));
    near.tassels.forEach((s) => expect(s).toBeCloseTo(1, 3));
    expect(Math.abs(near.swing)).toBeLessThan(0.05);
    expect(near.glow).toBeLessThan(0.01);
    // heading the way the CSS idle sway starts: towards negative angles
    expect(laceFrame(LACE.DRAW - 0.05).swing).toBeGreaterThan(0);
  });

  it('drops the swags in pairs from the centre outwards, each falling past its depth and settling like fabric', () => {
    const starts = swagPairs.map((_, k) => times(0, LACE.DRAW).find((t) => laceFrame(t).swags[k] > 0)!);
    for (let k = 1; k < starts.length; k++) expect(starts[k]).toBeGreaterThan(starts[k - 1]);
    const deepest = Math.max(...times(0, LACE.DRAW).map((t) => laceFrame(t).swags[0]));
    expect(deepest).toBeGreaterThan(LACE.DEPTH * 1.2);
  });

  it('swings the pendant star like a pendulum that calms down', () => {
    const early = Math.max(...times(0.75, 2.5).map((t) => Math.abs(laceFrame(t).swing)));
    const late = Math.max(...times(4.5, LACE.DRAW).map((t) => Math.abs(laceFrame(t).swing)));
    expect(early).toBeGreaterThan(8);
    expect(late).toBeLessThan(4);
  });

  it('brings the tassels in last, from the centre outwards', () => {
    const starts = Array.from({ length: LACE.N / 2 - 1 }, (_, d) => times(0, LACE.DRAW).find((t) => laceFrame(t).tassels[d] > 0)!);
    expect(starts[0]).toBeGreaterThan(3.5);
    for (let d = 1; d < starts.length; d++) expect(starts[d]).toBeGreaterThan(starts[d - 1]);
  });
});
