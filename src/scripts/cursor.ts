import { motionAllowed, onMotionChange } from '../lib/motion';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export function initCursor(): void {
  const root = document.querySelector<HTMLElement>('[data-cursor]');
  if (!root || root.dataset.ready === 'true') return;
  root.dataset.ready = 'true';
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const star = root.querySelector<HTMLElement>('.cursor-star')!;
  const canvas = root.querySelector<HTMLCanvasElement>('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const sparks: Spark[] = [];
  let raf = 0;
  let last = performance.now();
  let lastX = -1;
  let lastY = -1;

  const enabled = () => fine.matches && motionAllowed();
  const applyClass = () => document.documentElement.classList.toggle('star-cursor', enabled());
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const tick = (now: number) => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 30 * dt;
      const a = s.life / 0.6;
      ctx.globalAlpha = a;
      ctx.fillStyle = '#f3d68a';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 1.6 * a + 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (sparks.length > 0) raf = requestAnimationFrame(tick);
  };

  window.addEventListener('pointermove', (e) => {
    if (!enabled() || e.pointerType !== 'mouse') return;
    // `translate`, not `transform`: the hover `scale` is applied outside `transform` and would multiply the offset
    star.style.translate = `${e.clientX}px ${e.clientY}px`;
    const target = e.target as Element | null;
    root.classList.toggle('is-hover', !!target?.closest('a, button, [role="button"], [data-tilt], label, summary'));
    root.classList.toggle('is-text', !!target?.closest('input, textarea, [contenteditable="true"]'));
    if (lastX < 0) {
      lastX = e.clientX;
      lastY = e.clientY;
    } else if (Math.hypot(e.clientX - lastX, e.clientY - lastY) > 14 && sparks.length < 60) {
      sparks.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40, life: 0.6 });
      lastX = e.clientX;
      lastY = e.clientY;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }
  }, { passive: true });
  document.addEventListener('mouseleave', () => root.classList.add('is-away'));
  document.addEventListener('mouseenter', () => root.classList.remove('is-away'));
  window.addEventListener('resize', resize);
  fine.addEventListener('change', applyClass);
  onMotionChange(applyClass);
  document.addEventListener('astro:after-swap', applyClass);
  resize();
  applyClass();
}
