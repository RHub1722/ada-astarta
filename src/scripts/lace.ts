import { CX, LACE, type LaceFrame, laceFrame, STAR_Y, swagPath } from '../lib/lace';

/* Drapes a lace divider (LaceDivider.astro) when it comes into view, frame by frame from laceFrame().
   Its state is `data-lace`: ready (emptied, waiting) → drawing → done (lace.css then sways the star).
   A divider already scrolled past when the page opens is completed at once. */

export interface LacePlayer {
  /** Back to the complete, still lace of the markup (animations switched off, page left). */
  destroy(): void;
}

const HALF = LACE.W / 2;

export function lacePlayer(root: HTMLElement): LacePlayer | null {
  const halves = [...root.querySelectorAll<SVGPathElement>('.lace-line')];
  const swags = [...root.querySelectorAll<SVGPathElement>('.lace-swag')];
  const tassels = [...root.querySelectorAll<SVGGElement>('.lace-tassel')];
  const pendant = root.querySelector<SVGGElement>('.lace-pendant');
  const thread = root.querySelector<SVGLineElement>('.lace-thread');
  const star = root.querySelector<SVGGElement>('.lace-star');
  const halo = root.querySelector<SVGCircleElement>('.lace-halo');
  if (!pendant || !thread || !star || !halo || halves.length !== 2) return null;

  const render = (f: LaceFrame) => {
    for (const h of halves) {
      h.style.strokeDasharray = `${HALF} ${HALF + 2}`;
      h.style.strokeDashoffset = String(HALF * (1 - f.line));
      h.style.opacity = f.line > 0 ? '' : '0';
    }
    for (const s of swags) {
      const k = Number(s.dataset.k);
      s.setAttribute('d', swagPath(Number(s.dataset.i), f.swags[k]));
      s.style.opacity = String(f.swagOpacity[k]);
    }
    for (const g of tassels) {
      const q = f.tassels[Number(g.dataset.d) - 1];
      g.querySelector('line')?.setAttribute('y2', String(LACE.Y + LACE.TASSEL * q));
      g.querySelector('circle')?.setAttribute('r', String(1.4 * Math.max(q, 0)));
      g.style.opacity = q > 0 ? '' : '0';
    }
    thread.setAttribute('y2', String(LACE.Y + f.thread));
    thread.style.opacity = f.thread > 0.2 ? '' : '0';
    star.setAttribute('transform', `translate(${CX} ${STAR_Y}) rotate(${f.star.rotate}) scale(${Math.max(f.star.scale, 0.0001)})`);
    star.style.opacity = String(f.star.opacity);
    halo.setAttribute('r', String(8 + 8 * f.glow));
    halo.style.opacity = String(0.9 * f.glow);
    pendant.style.rotate = f.swing ? `${f.swing}deg` : '';
  };

  let raf = 0;
  let t0 = 0;
  const finish = () => {
    cancelAnimationFrame(raf);
    render(laceFrame(LACE.DRAW));
    root.dataset.lace = 'done';
  };
  const tick = (now: number) => {
    const t = (now - t0) / 1000;
    if (t >= LACE.DRAW) return finish();
    render(laceFrame(t));
    raf = requestAnimationFrame(tick);
  };
  const play = () => {
    root.dataset.lace = 'drawing';
    t0 = performance.now();
    raf = requestAnimationFrame(tick);
  };

  render(laceFrame(0));
  root.dataset.lace = 'ready';
  const io = new IntersectionObserver(
    ([entry]) => {
      if (root.dataset.lace !== 'ready') return;
      if (entry.isIntersecting) play();
      else if (entry.boundingClientRect.bottom < 0) finish(); // already scrolled past
      else return;
      io.disconnect();
    },
    { rootMargin: '0px 0px -5% 0px' },
  );
  io.observe(root);

  return {
    destroy() {
      io.disconnect();
      cancelAnimationFrame(raf);
      render(laceFrame(LACE.DRAW));
      for (const el of [...halves, ...swags, ...tassels, thread, star, halo, pendant]) el.removeAttribute('style');
      pendant.style.transformOrigin = `${CX}px ${LACE.Y}px`;
      delete root.dataset.lace;
    },
  };
}
