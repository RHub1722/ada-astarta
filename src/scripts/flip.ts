import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { motionAllowed } from '../lib/motion';

gsap.registerPlugin(Flip);
let state: ReturnType<typeof Flip.getState> | null = null;

document.addEventListener('ada:filter-before', (event) => {
  if (!motionAllowed()) return;
  state = Flip.getState((event as CustomEvent<{ items: HTMLElement[] }>).detail.items);
});

document.addEventListener('ada:filter-after', () => {
  if (!state) return;
  Flip.from(state, {
    duration: 0.5,
    ease: 'power2.inOut',
    onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.4 }),
  });
  state = null;
});
