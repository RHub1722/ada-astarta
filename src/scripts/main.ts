import { initFilters } from './filter';
import { initHeader } from './header';
import { initLightbox } from './lightbox';
import { onPage } from './lifecycle';

onPage(initHeader);
onPage(initFilters);
onPage(initLightbox);
