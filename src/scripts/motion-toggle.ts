import { motionAllowed, onMotionChange, setMotion } from '../lib/motion';

export function initMotionToggle(): () => void {
  const ac = new AbortController();
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]')];
  const sync = () => buttons.forEach((b) => b.setAttribute('aria-pressed', String(motionAllowed())));
  buttons.forEach((b) => b.addEventListener('click', () => setMotion(!motionAllowed()), { signal: ac.signal }));
  sync();
  const off = onMotionChange(sync);
  return () => {
    ac.abort();
    off();
  };
}
