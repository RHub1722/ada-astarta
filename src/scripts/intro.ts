import { whenBackgroundReady } from '../background';
import { motionAllowed } from '../lib/motion';
import { INTRO_KEY, shouldPlayIntro } from './transition-rules';

/** The longest intro animation: the glint starts at 0.9 s and runs 1.6 s (components.css). */
const INTRO_MS = 2600;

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
  // the animations themselves live in components.css and run while data-intro is 'playing'
  root.dataset.intro = 'playing';
  root.classList.remove('intro-pending');
  void whenBackgroundReady().then((bg) => bg.igniteSequence(1.6));
  const done = window.setTimeout(() => {
    root.dataset.intro = 'played';
  }, INTRO_MS);
  return () => {
    window.clearTimeout(done);
    if (root.dataset.intro === 'playing') root.dataset.intro = 'played';
  };
}
