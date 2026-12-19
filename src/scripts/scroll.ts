import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { motionAllowed, onMotionChange } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger, SplitText);

let lenis: Lenis | null = null;

function setLenis(on: boolean): void {
  if (on && !lenis) {
    lenis = new Lenis({ autoRaf: false, lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
  } else if (!on && lenis) {
    lenis.destroy();
    lenis = null;
  }
}

gsap.ticker.add((time) => lenis?.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

onMotionChange(() => {
  const on = motionAllowed();
  setLenis(on);
  if (!on) {
    ScrollTrigger.getAll().forEach((t) => t.kill());
    gsap.set('[data-reveal], .lace-divider path', { clearProps: 'opacity,transform,strokeDashoffset' });
  }
});

export function initScroll(): () => void {
  const allowed = motionAllowed();
  setLenis(allowed);
  document.documentElement.classList.add('reveal-armed');
  lenis?.resize();
  const main = document.querySelector<HTMLElement>('main');
  if (!allowed || !main) return () => {};

  const ctx = gsap.context(() => {
    for (const el of main.querySelectorAll<HTMLElement>('[data-reveal]')) {
      if (el.dataset.reveal === 'lines') {
        gsap.set(el, { opacity: 1 });
        const split = SplitText.create(el, { type: 'lines', mask: 'lines' });
        gsap.from(split.lines, { yPercent: 100, duration: 0.9, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
      } else {
        gsap.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
      }
    }
    for (const path of main.querySelectorAll<SVGPathElement>('.lace-divider path')) {
      gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: path, start: 'top 95%', once: true } });
    }
    for (const el of main.querySelectorAll<HTMLElement>('[data-parallax]')) {
      gsap.fromTo(el, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: el, scrub: true } });
    }
  }, main);
  requestAnimationFrame(() => ScrollTrigger.refresh());
  return () => ctx.revert();
}
