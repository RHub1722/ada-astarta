import { motionAllowed, onMotionChange, userDisabledMotion } from '../lib/motion';
import { joinBase } from '../lib/paths';
import { CurtainGL } from './curtain-gl';
import { type StarData, StarLayer } from './star-layer';
import { type FxOptions, fpsTooLow, fxOptions, pickTier, type Tier } from './tier';

export interface BackgroundController {
  readonly tier: Tier;
  igniteSequence(totalSec?: number): void;
}

let controller: BackgroundController | null = null;
let resolveReady: (c: BackgroundController) => void = () => {};
const ready = new Promise<BackgroundController>((resolve) => {
  resolveReady = resolve;
});

export const getBackground = (): BackgroundController | null => controller;
export const whenBackgroundReady = (): Promise<BackgroundController> => ready;

const NOOP: BackgroundController = { tier: 'off', igniteSequence() {} };

/** The WebGL curtain is soft and full-screen: render it at CSS pixels; only the 2D star layer gets up to 2×. */
const GL_DPR = 1;

const NO_BURST = 'a, button, input, textarea, select, label, summary, dialog, .panel, [data-no-burst]';

/** WebGL curtain state, exposed as `data-gl` on `[data-bg]`. */
type GlState = 'pending' | 'ready' | 'software' | 'failed' | 'none';

/** Test-only opt-in (set by Playwright before the page loads): run the shader on a software renderer. */
const allowSoftwareGl = () => (window as Window & { __ADA_ALLOW_SOFTWARE_GL__?: unknown }).__ADA_ALLOW_SOFTWARE_GL__ === true;

export function mountBackground(): void {
  const root = document.querySelector<HTMLElement>('[data-bg]');
  if (!root) {
    resolveReady(NOOP);
    return;
  }
  if (root.dataset.mounted === 'true') return;
  root.dataset.mounted = 'true';
  root.dataset.gl = 'pending' satisfies GlState;
  const stage = root.querySelector<HTMLElement>('[data-bg-stage]')!;
  const img = root.querySelector<HTMLImageElement>('.bg-image')!;
  const glCanvas = root.querySelector<HTMLCanvasElement>('[data-bg-gl]')!;
  const fxCanvas = root.querySelector<HTMLCanvasElement>('[data-bg-fx]')!;
  const starsUrl = joinBase(import.meta.env.BASE_URL, 'bg/curtain-stars.json');

  Promise.all([img.decode().catch(() => undefined), fetch(starsUrl).then((r) => r.json() as Promise<StarData>)])
    .then(([, data]) => start(root, stage, img, glCanvas, fxCanvas, data))
    .catch((error) => {
      console.warn('Background disabled:', error);
      root.dataset.tier = 'off';
      root.dataset.gl = 'none' satisfies GlState;
      resolveReady(NOOP);
    });
}

function start(root: HTMLElement, stage: HTMLElement, img: HTMLImageElement, glCanvas: HTMLCanvasElement, fxCanvas: HTMLCanvasElement, data: StarData): void {
  const stars = new StarLayer(fxCanvas, data);
  const nav = navigator as Navigator & { deviceMemory?: number };
  const t0 = performance.now();
  let gl: CurtainGL | null = null;
  let glFailed = false;
  let glAllowed = false;
  let tier: Tier = 'off';
  let opts: FxOptions = fxOptions('off', false);
  let downgraded = false;
  let mouse: { x: number; y: number } | null = null;
  let dpr = 1;
  let raf = 0;
  let touchTimer = 0;
  let last = t0;
  const probe: number[] = [];

  let sized = '';
  const sizeKey = () => `${stage.clientWidth}x${stage.clientHeight}@${Math.min(window.devicePixelRatio || 1, 2)}`;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    sized = sizeKey();
    stars.resize(w, h, dpr);
    gl?.resize(Math.round(w * GL_DPR), Math.round(h * GL_DPR));
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = (now - t0) / 1000;
    if (gl && tier === 'full') gl.render({ time: t, sway: opts.sway ? 1 : 0, light: opts.light && mouse ? 1 : 0, mouseX: (mouse?.x ?? 0) * GL_DPR, mouseY: (mouse?.y ?? 0) * GL_DPR });
    const busy = stars.frame(dt, t, mouse, opts);
    if (tier === 'full' && probe.length < 90) {
      probe.push(dt * 1000);
      if (probe.length === 90 && fpsTooLow(probe)) {
        downgraded = true;
        root.dataset.downgraded = 'true';
        apply();
      }
    }
    // apply() above may already have scheduled the next frame through kick()
    if (!raf && !document.hidden && ((gl && tier === 'full') || busy)) raf = requestAnimationFrame(frame);
  };

  const kick = () => {
    if (raf || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const setGl = (state: GlState) => {
    root.dataset.gl = state;
  };

  const apply = () => {
    const device = { deviceMemory: nav.deviceMemory, cores: navigator.hardwareConcurrency };
    let next = pickTier({ motion: motionAllowed(), ...device });
    if (downgraded && next === 'full') next = 'low';
    if (next === 'full' && !gl && !glFailed && glAllowed) {
      const made = CurtainGL.create(glCanvas, img, data.bandTop, allowSoftwareGl());
      if (made instanceof CurtainGL) {
        gl = made;
        setGl('ready');
      } else {
        glFailed = true;
        setGl(made);
      }
    } else if (glAllowed && !gl && !glFailed && pickTier({ motion: true, ...device }) !== 'full') {
      setGl('none'); // a low-end device never gets the WebGL curtain
    }
    if (next === 'full' && !gl) next = 'low';
    tier = next;
    opts = fxOptions(tier, userDisabledMotion());
    if (opts.particleRate === 0) stars.clearParticles();
    root.dataset.tier = tier;
    glCanvas.hidden = !(tier === 'full' && gl);
    resize();
    kick();
  };

  const updateShift = () => {
    const inner = document.body.dataset.page !== 'home';
    const shift = inner && motionAllowed() ? -Math.min(window.scrollY * 0.04, 40) : 0;
    stage.style.setProperty('--bg-shift', `${shift}px`);
  };

  const local = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    mouse = local(e);
    kick();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'touch') return;
    mouse = null;
    kick();
  });
  window.addEventListener('pointerdown', (e) => {
    const p = local(e);
    if (e.pointerType === 'touch') {
      mouse = p;
      window.clearTimeout(touchTimer);
      touchTimer = window.setTimeout(() => {
        mouse = null;
        kick();
      }, 700);
    }
    if (opts.particleRate > 0 && !(e.target as Element | null)?.closest(NO_BURST)) stars.burstAt(p.x, p.y);
    kick();
  });
  window.addEventListener('resize', () => {
    // Phones fire resize whenever the toolbar slides while scrolling; the layer keeps its size then
    // (background.css), and reallocating two screen-sized canvases mid-scroll would only stutter.
    if (sizeKey() === sized) return;
    resize();
    kick();
  });
  window.addEventListener('scroll', updateShift, { passive: true });
  document.addEventListener('visibilitychange', kick);
  document.addEventListener('astro:page-load', () => {
    updateShift();
    kick();
  });
  onMotionChange(apply);

  controller = {
    get tier() {
      return tier;
    },
    igniteSequence(totalSec = 1.6) {
      stars.igniteSequence((performance.now() - t0) / 1000, totalSec);
      kick();
    },
  };
  apply();
  updateShift();
  resolveReady(controller);

  // Create the WebGL curtain only once the page is idle, so it never competes with first paint.
  const allowGl = () => {
    glAllowed = true;
    apply();
  };
  const scheduleGl = () => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(allowGl, { timeout: 1500 });
    else window.setTimeout(allowGl, 1500);
  };
  if (document.readyState === 'complete') scheduleGl();
  else window.addEventListener('load', scheduleGl, { once: true });
}
