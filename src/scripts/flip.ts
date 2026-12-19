import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motionAllowed } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

type FlipPlugin = typeof import('gsap/Flip').Flip;

// The Flip plugin is a separate chunk: pages without filters never load it.
let Flip: FlipPlugin | null = null;
let loading: Promise<void> | null = null;
let state: ReturnType<FlipPlugin['getState']> | null = null;

function loadFlip(): Promise<void> {
  loading ??= import('gsap/Flip')
    .then((mod) => {
      gsap.registerPlugin(mod.Flip);
      Flip = mod.Flip;
    })
    .catch(() => {
      loading = null;
    });
  return loading;
}

/** Page init (deferred until after paint): fetch Flip ahead of the first filter click. */
export function initFlip(): void {
  if (document.querySelector('[data-filter-scope]')) void loadFlip();
}

document.addEventListener('ada:filter-before', (event) => {
  state = null;
  if (!motionAllowed()) return;
  if (!Flip) {
    void loadFlip(); // not here yet: this change happens without the animation
    return;
  }
  const items = (event as CustomEvent<{ items: HTMLElement[] }>).detail.items;
  Flip.killFlipsOf(items);
  state = Flip.getState(items);
});

document.addEventListener('ada:filter-after', () => {
  // Measure the scroll-reveal triggers against the new layout before Flip puts the items back at
  // their old places with inverse transforms (measured then, triggers of items that moved up would
  // land below the end of the page and never fire), and again once the items have settled.
  ScrollTrigger.refresh();
  if (!state || !Flip) return;
  Flip.from(state, {
    duration: 0.5,
    ease: 'power2.inOut',
    onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.4 }),
    onComplete: () => ScrollTrigger.refresh(),
  });
  state = null;
});
