export function isVisible(values: Record<string, string[]>, selected: Record<string, string>): boolean {
  return Object.entries(selected).every(([group, value]) => value === 'all' || (values[group] ?? []).includes(value));
}

export function initFilters(): () => void {
  const ac = new AbortController();
  for (const scope of document.querySelectorAll<HTMLElement>('[data-filter-scope]')) {
    const groups = [...scope.querySelectorAll<HTMLElement>('[data-filter-group]')];
    const items = [...scope.querySelectorAll<HTMLElement>('[data-filter-item]')];
    const names = groups.map((g) => g.dataset.filterGroup ?? '');
    const selected: Record<string, string> = Object.fromEntries(names.map((n) => [n, 'all']));

    const apply = () => {
      scope.dispatchEvent(new CustomEvent('ada:filter-before', { bubbles: true, detail: { items } }));
      for (const item of items) {
        const values = Object.fromEntries(
          names.map((n) => [n, (item.getAttribute(`data-filter-${n}`) ?? '').split(' ').filter(Boolean)]),
        );
        item.hidden = !isVisible(values, selected);
      }
      const empty = scope.querySelector<HTMLElement>('[data-filter-empty]');
      if (empty) empty.hidden = items.some((i) => !i.hidden);
      scope.dispatchEvent(new CustomEvent('ada:filter-after', { bubbles: true, detail: { items } }));
    };

    scope.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>('[data-filter-value]');
      const group = button?.closest<HTMLElement>('[data-filter-group]');
      if (!button || !group || !scope.contains(group)) return;
      selected[group.dataset.filterGroup ?? ''] = button.dataset.filterValue ?? 'all';
      for (const b of group.querySelectorAll('[data-filter-value]')) b.setAttribute('aria-pressed', String(b === button));
      apply();
    }, { signal: ac.signal });
  }
  return () => ac.abort();
}
