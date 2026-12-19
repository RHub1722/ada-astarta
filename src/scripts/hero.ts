import { motionAllowed } from '../lib/motion';

/** Gold under the mouse lights up over the hero name, like the curtain stars (fine pointers, motion on). */
export function initHeroGlow(): () => void {
  const hero = document.querySelector<HTMLElement>('.hero');
  const glow = hero?.querySelector<HTMLElement>('.title-glow');
  const title = glow?.parentElement;
  if (!hero || !glow || !title) return () => {};
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  let frame = 0;
  let x = 0;
  let y = 0;
  const paint = () => {
    frame = 0;
    const r = title.getBoundingClientRect();
    glow.style.setProperty('--mx', `${Math.round(x - r.left)}px`);
    glow.style.setProperty('--my', `${Math.round(y - r.top)}px`);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !fine.matches || !motionAllowed()) return;
    x = e.clientX;
    y = e.clientY;
    if (!frame) frame = requestAnimationFrame(paint);
  };
  const onLeave = () => {
    // a paint queued by the last move would light the gold again after the pointer has gone
    cancelAnimationFrame(frame);
    frame = 0;
    glow.style.removeProperty('--mx');
    glow.style.removeProperty('--my');
  };
  hero.addEventListener('pointermove', onMove, { passive: true });
  hero.addEventListener('pointerleave', onLeave);
  return () => {
    cancelAnimationFrame(frame);
    hero.removeEventListener('pointermove', onMove);
    hero.removeEventListener('pointerleave', onLeave);
  };
}
