/* The lace divider under page titles (LaceDivider.astro, scripts/lace.ts): a line with twelve swags hanging
   from it, a tassel at each point where two swags meet and a star hanging from the centre like a pendant.
   Drawn in 6 s: the line runs out from the centre, the swags drop in pairs from the centre outwards like
   fabric (past their depth and back), the star swings on its thread like a pendulum that calms down, the
   tassels come in last. After that the star keeps swaying gently (CSS, lace.css). */

export const LACE = {
  /** viewBox width and height */
  W: 420,
  H: 34,
  /** height of the line */
  Y: 3,
  /** swags along the line */
  N: 12,
  /** how far a swag hangs below the line */
  DEPTH: 7,
  /** thread of the pendant star, and the star's size */
  THREAD: 11,
  STAR: 16,
  /** tassel length */
  TASSEL: 5,
  /** seconds of drawing */
  DRAW: 6,
  /** pendulum: start, period (s) and the amplitude it calms down to (degrees) — the idle sway in lace.css */
  SWAY_START: 0.75,
  PERIOD: 1.5,
  SWAY: 2.5,
} as const;

const SW = LACE.W / LACE.N;
export const CX = LACE.W / 2;
/** Centre of the pendant star. */
export const STAR_Y = LACE.Y + LACE.THREAD + LACE.STAR / 2;

/** The swag at index i (left to right) hanging `depth` below the line. */
export function swagPath(i: number, depth: number): string {
  const x0 = i * SW;
  return `M${x0} ${LACE.Y} Q${x0 + SW / 2} ${LACE.Y + 2 * depth} ${x0 + SW} ${LACE.Y}`;
}

/** Swag indices by distance k from the centre: [left, right]. */
export const swagPairs: readonly (readonly [number, number])[] = Array.from({ length: LACE.N / 2 }, (_, k) => [LACE.N / 2 - 1 - k, LACE.N / 2 + k] as const);

/** Tassels by distance d (1 … N/2 − 1) from the centre, left and right of it. */
export const tassels: readonly { d: number; x: number }[] = Array.from({ length: LACE.N / 2 - 1 }, (_, i) => i + 1).flatMap((d) => [
  { d, x: CX - d * SW },
  { d, x: CX + d * SW },
]);
export const tasselXs = tassels.map((t) => t.x);

export interface LaceFrame {
  /** share of each half of the line drawn, from the centre outwards */
  line: number;
  /** depth (px) and opacity of the swags by distance k from the centre */
  swags: number[];
  swagOpacity: number[];
  /** length factor of the tassels by distance d − 1 from the centre (overshoots a little) */
  tassels: number[];
  /** thread length (px) */
  thread: number;
  star: { scale: number; rotate: number; opacity: number };
  /** glow around the star, 0 … 1 */
  glow: number;
  /** pendulum angle of thread and star, degrees */
  swing: number;
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const easeOut = (p: number) => 1 - (1 - p) ** 3;
const easeBack = (p: number) => (p <= 0 ? 0 : 1 + 2.70158 * (p - 1) ** 3 + 1.70158 * (p - 1) ** 2);
const bell = (t: number, a: number, b: number) => Math.sin(Math.PI * seg(t, a, b));
const swagStart = (k: number) => 0.9 + k * 0.32;

/** The lace at t seconds after it started drawing. */
export function laceFrame(t: number): LaceFrame {
  const pairs = LACE.N / 2;
  if (t >= LACE.DRAW) {
    return {
      line: 1,
      swags: Array(pairs).fill(LACE.DEPTH),
      swagOpacity: Array(pairs).fill(1),
      tassels: Array(pairs - 1).fill(1),
      thread: LACE.THREAD,
      star: { scale: 1, rotate: 0, opacity: 1 },
      glow: 0,
      swing: 0,
    };
  }
  const swags = Array.from({ length: pairs }, (_, k) => {
    const tau = t - swagStart(k);
    return tau <= 0 ? 0 : LACE.DEPTH * (1 - Math.exp(-3.2 * tau) * Math.cos(8.5 * tau));
  });
  const appear = seg(t, 0.7, 1.2);
  // The pendulum's period puts a crossing of the middle at exactly DRAW s, moving towards negative
  // angles, where the CSS idle sway (lace.css) takes over with the same period.
  const tt = t - LACE.SWAY_START;
  const swing = tt <= 0 ? 0 : (LACE.SWAY + 13.5 * Math.exp(-0.8 * tt)) * Math.sin((2 * Math.PI * tt) / LACE.PERIOD);
  return {
    line: easeOut(seg(t, 0, 1.2)),
    swags,
    swagOpacity: Array.from({ length: pairs }, (_, k) => clamp01((t - swagStart(k)) / 0.12)),
    tassels: Array.from({ length: pairs - 1 }, (_, i) => easeBack(seg(t, 3.9 + (i + 1) * 0.24, 4.35 + (i + 1) * 0.24))),
    thread: LACE.THREAD * easeOut(seg(t, 0.3, 1.0)),
    star: { scale: easeBack(appear), rotate: (1 - easeOut(appear)) * 120, opacity: Math.min(1, appear * 3) },
    glow: Math.max(0.6 * bell(t, 0.8, 1.8), 0.8 * bell(t, 5.2, LACE.DRAW)),
    swing,
  };
}
