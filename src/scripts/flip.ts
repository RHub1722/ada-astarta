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
  if (state) {
    Flip.from(state, {
      duration: 0.5,
      ease: 'power2.inOut',
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.4 }),
    });
    state = null;
  }
  ScrollTrigger.refresh();
});
