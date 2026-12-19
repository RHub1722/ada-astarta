export type HeaderState = 'shown' | 'hidden';

export function nextHeaderState(prevY: number, y: number, current: HeaderState, threshold = 8): HeaderState {
  if (y < 80) return 'shown';
  const dy = y - prevY;
  if (Math.abs(dy) < threshold) return current;
  return dy > 0 ? 'hidden' : 'shown';
}

export function initHeader(): () => void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const button = document.querySelector<HTMLButtonElement>('[data-menu-button]');
  if (!header || !button) return () => {};
  const ac = new AbortController();
  let lastY = window.scrollY;
  let state: HeaderState = 'shown';

  const setOpen = (open: boolean) => {
    button.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('menu-open', open);
  };

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const menuOpen = document.documentElement.classList.contains('menu-open');
    const next = menuOpen ? 'shown' : nextHeaderState(lastY, y, state);
    if (next !== state) {
      state = next;
      header.dataset.state = state;
    }
    lastY = y;
  }, { passive: true, signal: ac.signal });
  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'), { signal: ac.signal });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  }, { signal: ac.signal });

  return () => {
    ac.abort();
    setOpen(false);
  };
}
