export type HeaderState = 'shown' | 'hidden';

export function nextHeaderState(prevY: number, y: number, current: HeaderState, threshold = 8): HeaderState {
  if (y < 80) return 'shown';
  const dy = y - prevY;
  if (Math.abs(dy) < threshold) return current;
  return dy > 0 ? 'hidden' : 'shown';
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function initHeader(): () => void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const button = document.querySelector<HTMLButtonElement>('[data-menu-button]');
  if (!header || !button) return () => {};
  const ac = new AbortController();
  let lastY = window.scrollY;
  let state: HeaderState = 'shown';

  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  const setOpen = (open: boolean, moveFocus = false) => {
    button.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('menu-open', open);
    if (!moveFocus) return;
    if (open) header.querySelector<HTMLElement>('.site-nav a')?.focus();
    else button.focus();
  };
  /** Focusable controls of the header that are rendered right now, in tab order. */
  const focusables = () => [...header.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const next = isOpen() ? 'shown' : nextHeaderState(lastY, y, state);
    if (next !== state) {
      state = next;
      header.dataset.state = state;
    }
    lastY = y;
  }, { passive: true, signal: ac.signal });
  button.addEventListener('click', () => setOpen(!isOpen(), true), { signal: ac.signal });
  document.addEventListener('keydown', (e) => {
    // The full-screen menu (≤1099 px) covers the page: Escape closes it and gives focus back to the
    // menu button, Tab and Shift+Tab cycle inside the header. A modal dialog on top handles its own keys.
    if (!isOpen() || document.querySelector('dialog[open]')) return;
    const overlay = button.getClientRects().length > 0;
    if (e.key === 'Escape') {
      setOpen(false, overlay);
      return;
    }
    if (e.key !== 'Tab' || !overlay) return;
    const items = focusables();
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (!header.contains(active)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }, { signal: ac.signal });

  return () => {
    ac.abort();
    setOpen(false);
  };
}
