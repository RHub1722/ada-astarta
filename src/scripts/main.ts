import { mountBackground } from '../background';
import { applyMotionAttr, onMotionChange } from '../lib/motion';
import { initCursor } from './cursor';
import './flip';
import { initFilters } from './filter';
import { initHeader } from './header';
import { initIntro } from './intro';
import { initLightbox } from './lightbox';
import { onPage } from './lifecycle';
import { initMotionToggle } from './motion-toggle';
import { initScroll } from './scroll';
import { initSearch } from './search-ui';
import { initTilt } from './tilt';
import './transitions';

mountBackground();
initCursor();
onMotionChange(applyMotionAttr);
document.addEventListener('astro:after-swap', applyMotionAttr);

onPage(initHeader);
onPage(initFilters);
onPage(initLightbox);
onPage(initSearch);
onPage(initMotionToggle);
onPage(initScroll);
onPage(initTilt);
onPage(initIntro);
