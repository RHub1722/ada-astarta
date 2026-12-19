export function stepIndex(index: number, count: number, dir: 1 | -1): number {
  return (index + dir + count) % count;
}

export function initLightbox(): () => void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox-dialog]');
  if (!dialog) return () => {};
  const img = dialog.querySelector<HTMLImageElement>('[data-lightbox-image]')!;
  const caption = dialog.querySelector<HTMLElement>('[data-lightbox-caption]')!;
  const counter = dialog.querySelector<HTMLElement>('[data-lightbox-counter]')!;
  const prev = dialog.querySelector<HTMLButtonElement>('[data-lightbox-prev]')!;
  const next = dialog.querySelector<HTMLButtonElement>('[data-lightbox-next]')!;
  const close = dialog.querySelector<HTMLButtonElement>('[data-lightbox-close]')!;
  const ac = new AbortController();
  const opts = { signal: ac.signal };
  let items: HTMLAnchorElement[] = [];
  let index = 0;
  let startX = 0;

  const show = (i: number) => {
    index = i;
    const link = items[i];
    img.src = link.href;
    img.alt = link.querySelector('img')?.alt ?? '';
    caption.textContent = link.dataset.caption ?? '';
    counter.textContent = `${i + 1} / ${items.length}`;
    prev.hidden = next.hidden = items.length < 2;
  };
  const step = (dir: 1 | -1) => {
    if (items.length > 1) show(stepIndex(index, items.length, dir));
  };

  // Capture phase: runs before ClientRouter, so the router never tries to "navigate" to an image file.
  document.addEventListener('click', (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-lightbox]');
    if (!link) return;
    event.preventDefault();
    const group = link.dataset.lightbox ?? '';
    items = [...document.querySelectorAll<HTMLAnchorElement>('a[data-lightbox]')].filter(
      (a) => a.dataset.lightbox === group && (a === link || a.offsetParent !== null),
    );
    show(items.indexOf(link));
    dialog.showModal();
  }, { capture: true, signal: ac.signal });

  prev.addEventListener('click', () => step(-1), opts);
  next.addEventListener('click', () => step(1), opts);
  close.addEventListener('click', () => dialog.close(), opts);
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  }, opts);
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  }, opts);
  img.addEventListener('pointerdown', (e) => {
    startX = e.clientX;
  }, opts);
  img.addEventListener('pointerup', (e) => {
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  }, opts);
  dialog.addEventListener('close', () => img.removeAttribute('src'), opts);

  return () => {
    ac.abort();
    if (dialog.open) dialog.close();
  };
}
