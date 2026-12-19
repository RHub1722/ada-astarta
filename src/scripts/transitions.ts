import type { TransitionBeforePreparationEvent, TransitionBeforeSwapEvent } from 'astro:transitions/client';
import { gsap } from 'gsap';
import { motionAllowed } from '../lib/motion';
import { shouldUseCurtain } from './transition-rules';

let closed = false;
let tl: gsap.core.Timeline | null = null;
let settle: (() => void) | null = null;
let safety: ReturnType<typeof setTimeout> | undefined;

function halves(): [Element, Element] | null {
  const root = document.querySelector('[data-curtain]');
  const left = root?.querySelector('.curtain-left');
  const right = root?.querySelector('.curtain-right');
  return left && right ? [left, right] : null;
}

function stopRunning(): void {
  tl?.kill();
  tl = null;
  const done = settle;
  settle = null;
  done?.();
}

function closeCurtain(): Promise<void> {
  const h = halves();
  if (!h) return Promise.resolve();
  stopRunning();
  closed = true;
  clearTimeout(safety);
  safety = setTimeout(() => {
    if (closed) openCurtain();
  }, 4000);
  document.documentElement.dataset.curtain = 'closing';
  return new Promise((resolve) => {
    settle = resolve;
    // rAF-driven tweens stall in a hidden tab; never let the loader wait longer than this.
    setTimeout(resolve, 600);
    tl = gsap
      .timeline({
        onComplete: () => {
          document.documentElement.dataset.curtain = 'closed';
          tl = null;
          settle = null;
          resolve();
        },
      })
      .to(h[0], { xPercent: 0, duration: 0.45, ease: 'power3.in' }, 0)
      .to(h[1], { xPercent: 0, duration: 0.45, ease: 'power3.in' }, 0);
  });
}

function openCurtain(): void {
  if (!closed) return;
  closed = false;
  clearTimeout(safety);
  stopRunning();
  const h = halves();
  if (!h) return;
  tl = gsap
    .timeline({
      delay: 0.05,
      onComplete: () => {
        document.documentElement.dataset.curtain = 'open';
        tl = null;
      },
    })
    .to(h[0], { xPercent: -101, duration: 0.6, ease: 'power3.out' }, 0)
    .to(h[1], { xPercent: 101, duration: 0.6, ease: 'power3.out' }, 0);
}

document.addEventListener('astro:before-preparation', (event) => {
  const e = event as TransitionBeforePreparationEvent;
  const morph = Boolean(e.sourceElement?.closest('[data-transition="morph"]'));
  if (!shouldUseCurtain({ motion: motionAllowed(), morph, samePage: e.from.pathname === e.to.pathname, hidden: document.hidden })) return;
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

// Astro only drops view-transition animations for the system reduced-motion setting; the site's own
// switch must stop the cover morph and the root crossfade too.
document.addEventListener('astro:before-swap', (event) => {
  if (motionAllowed()) return;
  const vt = (event as TransitionBeforeSwapEvent).viewTransition as ViewTransition | undefined;
  if (!vt) return;
  vt.ready.catch(() => {}); // a skipped transition rejects `ready`
  vt.skipTransition();
});

document.addEventListener('astro:page-load', openCurtain);
window.addEventListener('pageshow', openCurtain);
