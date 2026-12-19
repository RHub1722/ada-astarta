import { mountBackground } from '../background';
import { applyMotionAttr, onMotionChange } from '../lib/motion';
import { initCursor } from './cursor';
import { initFilters } from './filter';
import { initFlip } from './flip';
import { initHeader } from './header';
import { initHeroGlow } from './hero';
import { armIntro, initIntro } from './intro';
import { afterPaint, onPage } from './lifecycle';
import { initLightbox } from './lightbox';
import { initMotionToggle } from './motion-toggle';
import { initScroll } from './scroll';
import { initSearch } from './search-ui';
import { initTilt } from './tilt';
import './transitions';

// The cursor stays in module evaluation: deferred, its 2D canvas context became a separate long task
// after paint (measured: worse Lighthouse TBT on both measured pages).
initCursor();
onMotionChange(applyMotionAttr);
document.addEventListener('astro:after-swap', applyMotionAttr);
document.addEventListener('astro:after-swap', armIntro);
// Decoration starts after the first paint so it never delays the page's main content.
afterPaint(mountBackground);

onPage(initHeader);
onPage(initFilters);
onPage(initLightbox);
onPage(initSearch);
onPage(initMotionToggle);
onPage(initScroll, { defer: true });
onPage(initTilt, { defer: true });
onPage(initFlip, { defer: true });
onPage(initHeroGlow, { defer: true });
onPage(initIntro);
