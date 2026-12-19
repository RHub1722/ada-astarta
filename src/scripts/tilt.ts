import { motionAllowed } from '../lib/motion';

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function tiltFromPointer(rect: Rect, x: number, y: number, max = 8): { rx: number; ry: number; gx: number; gy: number } {
  const px = Math.min(1, Math.max(0, (x - rect.left) / rect.width));
  const py = Math.min(1, Math.max(0, (y - rect.top) / rect.height));
  return {
    rx: Number(((0.5 - py) * 2 * max).toFixed(2)),
    ry: Number(((px - 0.5) * 2 * max).toFixed(2)),
    gx: Math.round(px * 100),
    gy: Math.round(py * 100),
  };
}

export function initTilt(): () => void {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
  const ac = new AbortController();
  for (const el of document.querySelectorAll<HTMLElement>('[data-tilt]')) {
    el.addEventListener('pointermove', (e) => {
      if (!motionAllowed()) return;
      const t = tiltFromPointer(el.getBoundingClientRect(), e.clientX, e.clientY);
      el.style.setProperty('--rx', String(t.rx));
      el.style.setProperty('--ry', String(t.ry));
      el.style.setProperty('--gx', String(t.gx));
      el.style.setProperty('--gy', String(t.gy));
    }, { signal: ac.signal });
    el.addEventListener('pointerleave', () => {
      for (const v of ['--rx', '--ry', '--gx', '--gy']) el.style.removeProperty(v);
    }, { signal: ac.signal });
  }
  return () => ac.abort();
}
