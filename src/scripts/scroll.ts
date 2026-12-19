import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { motionAllowed, onMotionChange } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger, SplitText);

let lenis: Lenis | null = null;
const lenisTick = (time: number) => lenis?.raf(time * 1000);

// Lenis rides the GSAP ticker only while it exists, so the ticker can sleep when nothing moves.
function setLenis(on: boolean): void {
  if (on && !lenis) {
    lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(lenisTick);
  } else if (!on && lenis) {
    gsap.ticker.remove(lenisTick);
    lenis.destroy();
    lenis = null;
  }
}

gsap.ticker.lagSmoothing(0);

let main: HTMLElement | null = null;
let ctx: gsap.Context | null = null;

function setupReveals(root: HTMLElement): void {
  ctx = gsap.context(() => {
    for (const el of root.querySelectorAll<HTMLElement>('[data-reveal]')) {
      if (el.dataset.reveal === 'lines') {
        gsap.set(el, { opacity: 1 });
        SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, { yPercent: 100, duration: 0.9, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 92%', once: true } }),
        });
      } else {
        gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
      }
    }
    for (const path of root.querySelectorAll<SVGPathElement>('.lace-divider path')) {
      gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: path, start: 'top 95%', once: true } });
    }
    for (const el of root.querySelectorAll<HTMLElement>('[data-parallax]')) {
      gsap.fromTo(el, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: el, scrub: true } });
    }
  }, root);
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

onMotionChange(() => {
  if (!motionAllowed()) {
    ctx?.revert();
    ctx = null;
    setLenis(false);
  } else {
    setLenis(true);
    if (main && !ctx) setupReveals(main);
  }
});

export function initScroll(): () => void {
  const allowed = motionAllowed();
  setLenis(allowed);
  document.documentElement.classList.add('reveal-armed');
  lenis?.resize();
  main = document.querySelector<HTMLElement>('main');
  if (allowed && main) setupReveals(main);
  const mine = main;
  const fontsReady = document.fonts?.ready.then(() => {
    if (main === mine) ScrollTrigger.refresh();
  });
  void fontsReady;
  return () => {
    ctx?.revert();
    ctx = null;
    main = null;
  };
}
