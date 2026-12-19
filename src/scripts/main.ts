import { mountBackground } from '../background';
import { applyMotionAttr, onMotionChange } from '../lib/motion';
import { initCursor } from './cursor';
import { initFilters } from './filter';
import { initFlip } from './flip';
import { initHeader } from './header';
import { initIntro } from './intro';
import { afterPaint, onPage } from './lifecycle';
import { initLightbox } from './lightbox';
import { initMotionToggle } from './motion-toggle';
import { initScroll } from './scroll';
import { initSearch } from './search-ui';
import { initTilt } from './tilt';
import './transitions';

onMotionChange(applyMotionAttr);
document.addEventListener('astro:after-swap', applyMotionAttr);
// Decoration starts after the first paint so it never delays the page's main content.
afterPaint(mountBackground);
afterPaint(initCursor);

onPage(initHeader);
onPage(initFilters);
onPage(initLightbox);
onPage(initSearch);
onPage(initMotionToggle);
onPage(initScroll, { defer: true });
onPage(initTilt, { defer: true });
onPage(initFlip, { defer: true });
onPage(initIntro);
