import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motionAllowed } from '../lib/motion';

gsap.registerPlugin(Flip, ScrollTrigger);
let state: ReturnType<typeof Flip.getState> | null = null;

document.addEventListener('ada:filter-before', (event) => {
  state = null;
  if (!motionAllowed()) return;
  const items = (event as CustomEvent<{ items: HTMLElement[] }>).detail.items;
  Flip.killFlipsOf(items);
  state = Flip.getState(items);
});

document.addEventListener('ada:filter-after', () => {
  // Measure the scroll-reveal triggers against the new layout before Flip puts the items back at
  // their old places with inverse transforms (measured then, triggers of items that moved up would
  // land below the end of the page and never fire), and again once the items have settled.
  ScrollTrigger.refresh();
  if (!state) return;
  Flip.from(state, {
    duration: 0.5,
    ease: 'power2.inOut',
    onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.4 }),
    onComplete: () => ScrollTrigger.refresh(),
  });
  state = null;
});
