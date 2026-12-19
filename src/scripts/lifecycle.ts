type Cleanup = () => void;

/** Runs `fn` once the next frame has been painted (non-critical work). Returns a canceller. */
export function afterPaint(fn: () => void): Cleanup {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const frame = requestAnimationFrame(() => {
    timer = setTimeout(fn, 0);
  });
  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
  };
}

/**
 * Runs `init` on every page (first load and each ClientRouter navigation) and cleans up before the swap.
 * With `defer`, `init` waits until the page has been painted; a swap before that cancels it.
 */
export function onPage(init: () => Cleanup | void, { defer = false }: { defer?: boolean } = {}): void {
  let cleanup: Cleanup | void;
  document.addEventListener('astro:page-load', () => {
    cleanup?.();
    if (!defer) {
      cleanup = init();
      return;
    }
    let inner: Cleanup | void;
    const cancel = afterPaint(() => {
      inner = init();
    });
    cleanup = () => {
      cancel();
      inner?.();
    };
  });
  document.addEventListener('astro:before-swap', () => {
    cleanup?.();
    cleanup = undefined;
  });
}
