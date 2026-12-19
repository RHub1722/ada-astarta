import { navigate } from 'astro:transitions/client';
import { routes } from '../lib/paths';
import { groupResults, normalize, type SearchRecord } from '../lib/search';

const HINT = 'Начните вводить — например, «Леонхард» или «Yoma».';
let searcher: ((q: string) => SearchRecord[]) | null = null;
let loading: Promise<void> | null = null;
let failed = false;
let options: HTMLAnchorElement[] = [];
let active = 0;

const dialog = () => document.querySelector<HTMLDialogElement>('[data-search-dialog]');

function load(): Promise<void> {
  // the index and Fuse.js (a separate chunk) are fetched together on the first open
  loading ??= Promise.all([
    fetch(routes.searchIndex()).then((r) => {
      if (!r.ok) throw new Error(`search index: ${r.status}`);
      return r.json() as Promise<SearchRecord[]>;
    }),
    import('../lib/searcher'),
  ])
    .then(([records, { createSearcher }]) => {
      searcher = createSearcher(records);
      failed = false;
    })
    .catch(() => {
      loading = null;
      failed = true;
    });
  return loading;
}

function setActive(i: number): void {
  const input = dialog()?.querySelector<HTMLInputElement>('[data-search-input]');
  if (!input || options.length === 0) return;
  active = (i + options.length) % options.length;
  options.forEach((o, k) => o.setAttribute('aria-selected', String(k === active)));
  input.setAttribute('aria-activedescendant', options[active].id);
  options[active].scrollIntoView({ block: 'nearest' });
}

function render(): void {
  const d = dialog();
  if (!d) return;
  const input = d.querySelector<HTMLInputElement>('[data-search-input]')!;
  const list = d.querySelector<HTMLElement>('[data-search-results]')!;
  const status = d.querySelector<HTMLElement>('[data-search-status]')!;
  list.replaceChildren();
  options = [];
  input.removeAttribute('aria-activedescendant');
  input.setAttribute('aria-expanded', 'false');

  if (!searcher) {
    status.textContent = failed ? 'Не удалось загрузить указатель. Попробуйте ещё раз.' : 'Загружаю указатель…';
    return;
  }
  if (normalize(input.value).length < 2) {
    status.textContent = HINT;
    return;
  }
  const results = searcher(input.value);
  if (results.length === 0) {
    status.textContent = 'Ничего не нашлось.';
    return;
  }
  status.textContent = `Найдено: ${results.length}`;
  for (const group of groupResults(results)) {
    const box = document.createElement('div');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-labelledby', `search-group-${group.type}`);
    const label = document.createElement('p');
    label.id = `search-group-${group.type}`;
    label.className = 'search-group-label';
    label.textContent = group.label;
    box.append(label);
    for (const item of group.items) {
      const a = document.createElement('a');
      a.href = item.url;
      a.id = `search-option-${options.length}`;
      a.className = 'search-option';
      a.setAttribute('role', 'option');
      const title = document.createElement('span');
      title.className = 'search-option-title';
      title.textContent = item.title;
      const subtitle = document.createElement('span');
      subtitle.className = 'search-option-subtitle';
      subtitle.textContent = item.subtitle;
      a.append(title, subtitle);
      box.append(a);
      options.push(a);
    }
    list.append(box);
  }
  input.setAttribute('aria-expanded', 'true');
  setActive(0);
}

export function openSearch(): void {
  const d = dialog();
  if (!d || d.open) return;
  d.showModal();
  d.querySelector<HTMLInputElement>('[data-search-input]')?.focus();
  render();
  void load().then(render);
}

// Global shortcuts: registered once for the whole session.
document.addEventListener('keydown', (e) => {
  if (e.isComposing || document.querySelector('dialog[open]')) return;
  const typing = !!(e.target as Element | null)?.closest('input, textarea, [contenteditable="true"]');
  if (e.code === 'KeyK' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    openSearch();
  } else if (e.key === '/' && !typing) {
    e.preventDefault();
    openSearch();
  }
});

export function initSearch(): () => void {
  const d = dialog();
  const ac = new AbortController();
  const opts = { signal: ac.signal };
  document.querySelectorAll('[data-search-open]').forEach((b) => b.addEventListener('click', openSearch, opts));
  if (!d) return () => ac.abort();
  const input = d.querySelector<HTMLInputElement>('[data-search-input]')!;
  const list = d.querySelector<HTMLElement>('[data-search-results]')!;

  input.addEventListener('input', render, opts);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(active + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(active - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = options[active];
      if (target) {
        d.close();
        void navigate(target.href);
      }
    }
  }, opts);
  list.addEventListener('click', (e) => {
    if ((e.target as Element).closest('[role="option"]')) d.close();
  }, opts);
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close();
  }, opts);
  d.addEventListener('close', () => {
    input.value = '';
    render();
  }, opts);

  return () => {
    ac.abort();
    if (d.open) d.close();
  };
}
