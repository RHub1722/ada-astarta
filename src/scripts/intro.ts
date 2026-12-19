import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { whenBackgroundReady } from '../background';
import { motionAllowed } from '../lib/motion';
import { INTRO_KEY, shouldPlayIntro } from './transition-rules';

gsap.registerPlugin(SplitText);

export function initIntro(): () => void {
  const root = document.documentElement;
  const isHome = document.body.dataset.page === 'home';
  let seen = false;
  try {
    seen = sessionStorage.getItem(INTRO_KEY) === 'seen';
  } catch {
    seen = true;
  }
  if (!shouldPlayIntro({ isHome, motion: motionAllowed(), seen })) {
    root.classList.remove('intro-pending');
    if (isHome) root.dataset.intro = 'skipped';
    return () => {};
  }
  try {
    sessionStorage.setItem(INTRO_KEY, 'seen');
  } catch {
    // ignore
  }
  root.dataset.intro = 'playing';
  const title = document.querySelector<HTMLElement>('[data-intro-title]');
  const fades = document.querySelectorAll<HTMLElement>('[data-intro-fade]');
  const split = title ? SplitText.create(title, { type: 'chars' }) : null;
  void whenBackgroundReady().then((bg) => bg.igniteSequence(1.6));

  const tl = gsap.timeline({
    onComplete: () => {
      root.dataset.intro = 'played';
      split?.revert();
    },
  });
  tl.set([title, ...fades].filter((el): el is HTMLElement => el !== null), { opacity: 1 });
  root.classList.remove('intro-pending');
  if (split) tl.from(split.chars, { opacity: 0, y: 18, duration: 0.6, stagger: 0.06, ease: 'power2.out' }, 0.3);
  tl.from(fades, { opacity: 0, y: 12, duration: 0.8, stagger: 0.15 }, 0.9);
  return () => {
    tl.kill();
    split?.revert();
  };
}
