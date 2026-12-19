import { whenBackgroundReady } from '../background';
import { motionAllowed } from '../lib/motion';
import { INTRO_KEY, shouldPlayIntro } from './transition-rules';

/**
 * Only for a glint whose end never arrives (a hidden tab does not advance it); it normally ends 3.5 s after
 * the intro starts (1.26 s delay + 2.24 s, components.css), and this timer starts no earlier than the intro.
 */
const FALLBACK_MS = 4500;
/** The curtain stars light up from the top over the length of the name's rise and the kicker lines. */
const IGNITE_SEC = 2.24;

function introSeen(): boolean {
  try {
    return sessionStorage.getItem(INTRO_KEY) === 'seen';
  } catch {
    return true;
  }
}

/**
 * The intro's CSS (components.css) runs while `data-intro` is 'playing', so that attribute is set before the
 * page is first shown: by the inline script in BaseLayout on a full load, and here on astro:after-swap for a
 * client-side navigation (the swap replaces <html>'s attributes with the new document's).
 */
export function armIntro(): void {
  if (shouldPlayIntro({ isHome: document.body.dataset.page === 'home', motion: motionAllowed(), seen: introSeen() })) {
    document.documentElement.dataset.intro = 'playing';
  }
}

/** Marks the intro as seen for the session, lights the curtain stars, and reports 'played' when the glint has crossed. */
export function initIntro(): () => void {
  const root = document.documentElement;
  if (root.dataset.intro !== 'playing') {
    if (document.body.dataset.page === 'home') root.dataset.intro = 'skipped';
    return () => {};
  }
  try {
    sessionStorage.setItem(INTRO_KEY, 'seen');
  } catch {
    // ignore
  }
  void whenBackgroundReady().then((bg) => bg.igniteSequence(IGNITE_SEC));
  let active = true;
  const finish = () => {
    if (!active) return;
    active = false;
    window.clearTimeout(fallback);
    if (root.dataset.intro === 'playing') root.dataset.intro = 'played';
  };
  const fallback = window.setTimeout(finish, FALLBACK_MS);
  // `load` can come after the intro has ended; a finished animation's promise is already settled then.
  // No glint animation (motion switched off since, so the glint is hidden) also means the intro is over.
  const glint = document
    .querySelector('.title-glint')
    ?.getAnimations()
    .find((a) => a instanceof CSSAnimation && a.animationName === 'title-glint');
  if (glint) glint.finished.then(finish, finish);
  else finish();
  return () => {
    active = false;
    window.clearTimeout(fallback);
  };
}
