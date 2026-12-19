import { initFilters } from './filter';
import { initHeader } from './header';
import { initLightbox } from './lightbox';
import { onPage } from './lifecycle';
import { initSearch } from './search-ui';

onPage(initHeader);
onPage(initFilters);
onPage(initLightbox);
onPage(initSearch);
