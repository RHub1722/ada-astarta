import type { TransitionBeforePreparationEvent, TransitionBeforeSwapEvent } from 'astro:transitions/client';
import { motionAllowed } from '../lib/motion';
import { shouldUseCurtain, TOUCH_QUERY } from './transition-rules';

/* Phones and tablets change sections behind a closing curtain (transition-rules.ts); computers keep
   Astro's crossfade. The curtain moves with the Web Animations API on transform, opacity, scale and rotate, which the
   browser runs off the main thread: on a phone the new page's scripts start while the curtain opens
   and would stall a requestAnimationFrame tween. Every move starts from where the element is now, so an
   interrupted move carries on from there, and leaves its end state as inline style, which survives the
   page swap (the curtain is persisted). */
const CLOSE_MS = 420;
const OPEN_MS = 650;
const OPEN_DELAY_MS = 60;
const EASE_IN = 'cubic-bezier(0.55, 0.06, 0.68, 0.19)';
const EASE_OUT = 'cubic-bezier(0.22, 0.61, 0.36, 1)';
const SHUT = 'translateX(0)';
const AWAY = ['translateX(-101%)', 'translateX(101%)'] as const;
const STAR_PROPS = ['opacity', 'scale', 'rotate'] as const;

let closed = false;
let settle: (() => void) | null = null;
let safety: ReturnType<typeof setTimeout> | undefined;

interface Parts {
  halves: [HTMLElement, HTMLElement];
  star: HTMLElement | null;
}

function parts(): Parts | null {
  const root = document.querySelector('[data-curtain]');
  const left = root?.querySelector<HTMLElement>('.curtain-left');
  const right = root?.querySelector<HTMLElement>('.curtain-right');
  if (!root || !left || !right) return null;
  return { halves: [left, right], star: root.querySelector<HTMLElement>('.curtain-star') };
}

/** Animates `el` from its current computed values to `to`, which stays on it as inline style. */
function move(el: HTMLElement, to: Record<string, string>, options: KeyframeAnimationOptions): Animation {
  const now = getComputedStyle(el);
  const from: Record<string, string> = {};
  for (const prop of Object.keys(to)) from[prop] = now.getPropertyValue(prop);
  for (const running of el.getAnimations()) running.cancel();
  for (const [prop, value] of Object.entries(to)) el.style.setProperty(prop, value);
  return el.animate([from, to], { fill: 'backwards', ...options });
}

/** Lets a loader that still waits for the curtain go on. */
function release(): void {
  const done = settle;
  settle = null;
  done?.();
}

function closeCurtain(): Promise<void> {
  const p = parts();
  if (!p) return Promise.resolve();
  release();
  closed = true;
  clearTimeout(safety);
  safety = setTimeout(() => {
    if (closed) openCurtain();
  }, 4000);
  document.documentElement.dataset.curtain = 'closing';
  const runs = p.halves.map((half) => move(half, { transform: SHUT }, { duration: CLOSE_MS, easing: EASE_IN }));
  // a gold star lights up where the two gold edges meet
  if (p.star) move(p.star, { opacity: '1', scale: '1', rotate: '0deg' }, { duration: 340, delay: CLOSE_MS - 110, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
  return new Promise((resolve) => {
    const finish = () => {
      if (settle !== resolve) return;
      settle = null;
      resolve();
    };
    settle = resolve;
    // a hidden tab does not advance animations: never let the loader wait longer than this
    setTimeout(finish, CLOSE_MS + 180);
    Promise.all(runs.map((a) => a.finished)).then(
      () => {
        if (!closed) return;
        document.documentElement.dataset.curtain = 'closed';
        finish();
      },
      () => {}, // cancelled by the next move
    );
  });
}

function openCurtain(): void {
  if (!closed) return;
  closed = false;
  clearTimeout(safety);
  release();
  const p = parts();
  if (!p) return;
  const runs = p.halves.map((half, i) => move(half, { transform: AWAY[i] }, { duration: OPEN_MS, delay: OPEN_DELAY_MS, easing: EASE_OUT }));
  if (p.star) move(p.star, { opacity: '0', scale: '0.4', rotate: '45deg' }, { duration: 260, delay: OPEN_DELAY_MS, easing: 'ease-in' });
  Promise.all(runs.map((a) => a.finished)).then(
    () => {
      if (closed) return;
      for (const half of p.halves) half.style.removeProperty('transform');
      for (const prop of STAR_PROPS) p.star?.style.removeProperty(prop);
      document.documentElement.dataset.curtain = 'open';
    },
    () => {}, // cancelled by the next move
  );
}

document.addEventListener('astro:before-preparation', (event) => {
  const e = event as TransitionBeforePreparationEvent;
  const morph = Boolean(e.sourceElement?.closest('[data-transition="morph"]'));
  const use = shouldUseCurtain({
    motion: motionAllowed(),
    touch: window.matchMedia(TOUCH_QUERY).matches,
    morph,
    samePage: e.from.pathname === e.to.pathname,
    hidden: document.hidden,
    traverse: e.navigationType === 'traverse',
  });
  if (!use) return;
  const originalLoader = e.loader;
  e.loader = async function () {
    try {
      await Promise.all([closeCurtain(), originalLoader()]);
    } catch (err) {
      openCurtain();
      throw err;
    }
  };
});

// No view-transition animation runs when the curtain already hides the swap: its snapshots would freeze
// the curtain while it starts to open. Astro only drops these animations for the system reduced-motion
// setting, so the site's own switch must stop the cover morph and the root crossfade too.
document.addEventListener('astro:before-swap', (event) => {
  if (motionAllowed() && !closed) return;
  const vt = (event as TransitionBeforeSwapEvent).viewTransition as ViewTransition | undefined;
  if (!vt) return;
  vt.ready.catch(() => {}); // a skipped transition rejects `ready`
  vt.skipTransition();
});

document.addEventListener('astro:page-load', openCurtain);
window.addEventListener('pageshow', openCurtain);
