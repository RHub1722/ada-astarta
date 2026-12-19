import { mountBackground } from '../background';
import { applyMotionAttr, onMotionChange } from '../lib/motion';
import { initFilters } from './filter';
import { initHeader } from './header';
import { initLightbox } from './lightbox';
import { onPage } from './lifecycle';
import { initMotionToggle } from './motion-toggle';
import { initSearch } from './search-ui';

mountBackground();
onMotionChange(applyMotionAttr);
document.addEventListener('astro:after-swap', applyMotionAttr);

onPage(initHeader);
onPage(initFilters);
onPage(initLightbox);
onPage(initSearch);
onPage(initMotionToggle);
