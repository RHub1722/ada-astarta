import { initFilters } from './filter';
import { initHeader } from './header';
import { onPage } from './lifecycle';

onPage(initHeader);
onPage(initFilters);
