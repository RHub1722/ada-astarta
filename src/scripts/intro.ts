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
  const split = title ? SplitText.create(title, { type: 'chars' }) : null;
  void whenBackgroundReady().then((bg) => bg.igniteSequence(1.6));

  const tl = gsap.timeline({
    onComplete: () => {
      root.dataset.intro = 'played';
      split?.revert();
    },
  });
  if (title) tl.set(title, { opacity: 1 });
  root.classList.remove('intro-pending');
  if (split) tl.from(split.chars, { opacity: 0.15, y: 18, duration: 0.6, stagger: 0.06, ease: 'power2.out' }, 0.3);
  return () => {
    tl.kill();
    split?.revert();
  };
}
