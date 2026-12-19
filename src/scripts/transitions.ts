import type { TransitionBeforePreparationEvent } from 'astro:transitions/client';
import { gsap } from 'gsap';
import { motionAllowed } from '../lib/motion';
import { shouldUseCurtain } from './transition-rules';

let closed = false;

function halves(): [Element, Element] | null {
  const root = document.querySelector('[data-curtain]');
  const left = root?.querySelector('.curtain-left');
  const right = root?.querySelector('.curtain-right');
  return left && right ? [left, right] : null;
}

function closeCurtain(): Promise<void> {
  const h = halves();
  if (!h) return Promise.resolve();
  closed = true;
  document.documentElement.dataset.curtain = 'closing';
  return new Promise((resolve) => {
    gsap
      .timeline({
        onComplete: () => {
          document.documentElement.dataset.curtain = 'closed';
          resolve();
        },
      })
      .to(h[0], { x: 0, xPercent: 0, duration: 0.45, ease: 'power3.in' }, 0)
      .to(h[1], { x: 0, xPercent: 0, duration: 0.45, ease: 'power3.in' }, 0);
  });
}

function openCurtain(): void {
  if (!closed) return;
  closed = false;
  const h = halves();
  if (!h) return;
  gsap
    .timeline({
      delay: 0.05,
      onComplete: () => {
        document.documentElement.dataset.curtain = 'open';
      },
    })
    .to(h[0], { xPercent: -101, duration: 0.6, ease: 'power3.out' }, 0)
    .to(h[1], { xPercent: 101, duration: 0.6, ease: 'power3.out' }, 0);
}

document.addEventListener('astro:before-preparation', (event) => {
  const e = event as TransitionBeforePreparationEvent;
  const morph = Boolean(e.sourceElement?.closest('[data-transition="morph"]'));
  if (!shouldUseCurtain({ motion: motionAllowed(), morph, samePage: e.from.pathname === e.to.pathname })) return;
  const originalLoader = e.loader;
  e.loader = async function () {
    await Promise.all([closeCurtain(), originalLoader()]);
  };
});

document.addEventListener('astro:page-load', openCurtain);
