export const MOTION_KEY = 'ada-motion';
export type StoredMotion = 'on' | 'off' | null;

export function resolveMotion(systemReduced: boolean, stored: StoredMotion): boolean {
  if (stored === 'on') return true;
  if (stored === 'off') return false;
  return !systemReduced;
}

function readStored(): StoredMotion {
  try {
    const v = localStorage.getItem(MOTION_KEY);
    return v === 'on' || v === 'off' ? v : null;
  } catch {
    return null;
  }
}

const reducedQuery = () => window.matchMedia('(prefers-reduced-motion: reduce)');

export function motionAllowed(): boolean {
  return resolveMotion(reducedQuery().matches, readStored());
}

export function userDisabledMotion(): boolean {
  return readStored() === 'off';
}

export function applyMotionAttr(): void {
  document.documentElement.dataset.motion = motionAllowed() ? 'on' : 'off';
}

export function setMotion(on: boolean): void {
  try {
    localStorage.setItem(MOTION_KEY, on ? 'on' : 'off');
  } catch {
    // private mode: the choice lasts until reload
  }
  applyMotionAttr();
  window.dispatchEvent(new CustomEvent('ada:motion'));
}

export function onMotionChange(cb: () => void): () => void {
  const handler = () => cb();
  const mq = reducedQuery();
  window.addEventListener('ada:motion', handler);
  mq.addEventListener('change', handler);
  return () => {
    window.removeEventListener('ada:motion', handler);
    mq.removeEventListener('change', handler);
  };
}
