type Cleanup = () => void;

/** Runs `init` on every page (first load and each ClientRouter navigation) and cleans up before the swap. */
export function onPage(init: () => Cleanup | void): void {
  let cleanup: Cleanup | void;
  document.addEventListener('astro:page-load', () => {
    cleanup?.();
    cleanup = init();
  });
  document.addEventListener('astro:before-swap', () => {
    cleanup?.();
    cleanup = undefined;
  });
}
