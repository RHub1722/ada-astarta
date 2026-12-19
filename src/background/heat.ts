/** How strongly a star should glow for a cursor `distancePx` away (smoothstep, 0..1). */
export function targetHeat(distancePx: number, starRadiusPx: number, hoverRadiusPx = 70): number {
  const reach = hoverRadiusPx + starRadiusPx * 2;
  const t = Math.max(0, 1 - distancePx / reach);
  return t * t * (3 - 2 * t);
}

/** Eases heat toward the target: quick to light up, slow to fade. */
export function stepHeat(current: number, target: number): number {
  const next = current + (target - current) * (target > current ? 0.18 : 0.04);
  return next < 0.002 ? 0 : next;
}
