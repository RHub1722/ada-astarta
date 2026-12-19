import { stepHeat, targetHeat } from './heat';
import { type CoverLayout, coverLayout, toScreen } from './layout';
import type { FxOptions } from './tier';

export interface StarItem {
  x: number;
  y: number;
  r: number;
  peak: number;
  type: 'star' | 'moon';
}

export interface StarData {
  width: number;
  height: number;
  bandTop: number;
  items: StarItem[];
}

interface Star extends StarItem {
  phase: number;
  spin: number;
  heat: number;
  igniteAt: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  kind: 'fall' | 'burst';
}

function sprite(size: number, draw: (g: CanvasRenderingContext2D, h: number) => void): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d')!, size / 2);
  return c;
}

const FLARE = () =>
  sprite(256, (g, h) => {
    const rg = g.createRadialGradient(h, h, 0, h, h, h);
    rg.addColorStop(0, 'rgba(255,248,220,1)');
    rg.addColorStop(0.08, 'rgba(255,226,150,.9)');
    rg.addColorStop(0.3, 'rgba(230,180,80,.25)');
    rg.addColorStop(1, 'rgba(230,180,80,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, h * 2, h * 2);
    g.globalCompositeOperation = 'lighter';
    for (const [w, hh] of [[h * 0.07, h], [h, h * 0.07]]) {
      const lg = g.createRadialGradient(h, h, 0, h, h, h);
      lg.addColorStop(0, 'rgba(255,250,230,1)');
      lg.addColorStop(1, 'rgba(255,220,140,0)');
      g.fillStyle = lg;
      g.beginPath();
      g.ellipse(h, h, w, hh, 0, 0, Math.PI * 2);
      g.fill();
    }
  });

const HALO = () =>
  sprite(256, (g, h) => {
    const rg = g.createRadialGradient(h, h, 0, h, h, h);
    rg.addColorStop(0, 'rgba(255,236,180,.55)');
    rg.addColorStop(0.45, 'rgba(240,200,120,.18)');
    rg.addColorStop(1, 'rgba(240,200,120,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, h * 2, h * 2);
  });

export class StarLayer {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly stars: Star[];
  private readonly parts: Particle[] = [];
  private readonly flare = FLARE();
  private readonly halo = HALO();
  private layout: CoverLayout;
  private viewW = 0;
  private viewH = 0;
  private dpr = 1;
  private fallAcc = 0;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly data: StarData) {
    this.ctx = canvas.getContext('2d')!;
    this.stars = data.items.map((s) => ({ ...s, phase: Math.random() * Math.PI * 2, spin: Math.random() * Math.PI, heat: 0, igniteAt: 0 }));
    this.layout = coverLayout(1, 1, data.width, data.height);
  }

  resize(viewW: number, viewH: number, dpr: number): void {
    this.viewW = viewW;
    this.viewH = viewH;
    this.dpr = dpr;
    this.canvas.width = Math.round(viewW * dpr);
    this.canvas.height = Math.round(viewH * dpr);
    this.layout = coverLayout(viewW, viewH, this.data.width, this.data.height);
  }

  clearParticles(): void {
    this.parts.length = 0;
  }

  /** Stars light up stream by stream from top to bottom (intro). */
  igniteSequence(now: number, totalSec: number): void {
    for (const s of this.stars) s.igniteAt = now + (s.y / this.data.bandTop) * totalSec;
  }

  burstAt(x: number, y: number): void {
    let best: Star | null = null;
    let bestD = 60;
    for (const s of this.stars) {
      const [sx, sy] = toScreen(this.layout, s.x, s.y);
      const d = Math.hypot(sx - x, sy - y);
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    const nx = best ? best.x : (x - this.layout.offX) / (this.layout.imgW * this.layout.scale);
    const ny = best ? best.y : (y - this.layout.offY) / (this.layout.imgH * this.layout.scale);
    if (best) best.heat = 1.4;
    const n = best?.type === 'moon' ? 44 : best ? 26 : 16;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 0.03 + Math.random() * 0.09;
      this.parts.push({ x: nx, y: ny, vx: Math.cos(a) * sp * 0.6, vy: Math.sin(a) * sp - 0.02, life: 0, max: 0.8 + Math.random(), size: 1.2 + Math.random() * 2.2, kind: 'burst' });
    }
  }

  /** Draws one frame. Returns true while something is still animating. */
  frame(dt: number, now: number, mouse: { x: number; y: number } | null, o: FxOptions): boolean {
    const { ctx, layout } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.viewW, this.viewH);
    ctx.globalCompositeOperation = 'lighter';
    let busy = o.moonPulse;

    for (const s of this.stars) {
      if (s.type === 'star' && s.r < o.minStarRadius) continue;
      const [sx, sy] = toScreen(layout, s.x, s.y);
      if (sx < -40 || sy < -40 || sx > this.viewW + 40 || sy > this.viewH + 40) continue;
      const rpx = Math.max(s.r * layout.imgW * layout.scale, 1.5);
      let target = o.glow && mouse ? targetHeat(Math.hypot(sx - mouse.x, sy - mouse.y), rpx) : 0;
      if (s.igniteAt > 0) {
        const k = (now - s.igniteAt) / 0.6;
        if (k < 0) busy = true;
        else if (k <= 1) target = Math.max(target, 1 - k);
        else s.igniteAt = 0;
      }
      s.heat = stepHeat(s.heat, target);
      if (Math.abs(s.heat - target) > 0.002) busy = true;

      if (s.type === 'moon') {
        const pulse = o.moonPulse ? 0.15 * Math.sin(now * 0.8 + s.phase) : 0;
        const size = rpx * (3.2 + s.heat * 2.2);
        ctx.globalAlpha = Math.min(1, 0.35 + pulse + s.heat * 0.9);
        ctx.drawImage(this.halo, sx - size, sy - size, size * 2, size * 2);
        continue;
      }
      if (s.heat <= 0) continue;
      const big = Math.min(1, rpx / 8);
      const glow = rpx * (2.4 + s.heat * 4);
      ctx.globalAlpha = Math.min(1, s.heat * 0.8);
      ctx.drawImage(this.halo, sx - glow, sy - glow, glow * 2, glow * 2);
      const f = rpx * (3 + s.heat * 7) * (0.6 + 0.4 * big);
      ctx.globalAlpha = Math.min(1, s.heat);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(s.spin + (o.moonPulse ? now * 0.15 : 0) + s.heat * 0.6);
      ctx.drawImage(this.flare, -f, -f, f * 2, f * 2);
      ctx.restore();
    }

    if (o.particleRate > 0) {
      this.fallAcc += dt * o.particleRate;
      while (this.fallAcc > 1) {
        this.fallAcc -= 1;
        const s = this.stars[(Math.random() * this.stars.length) | 0];
        if (s.type === 'star' && s.y < this.data.bandTop - 0.06) {
          this.parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 0.002, vy: 0.012 + Math.random() * 0.02, life: 0, max: 2.5 + Math.random() * 2.5, size: 1 + Math.random() * 1.6, kind: 'fall' });
        }
      }
    }
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.life += dt;
      if (p.life > p.max || (p.kind === 'fall' && p.y > this.data.bandTop - 0.01)) {
        this.parts.splice(i, 1);
        continue;
      }
      if (p.kind === 'burst') {
        p.vy += 0.06 * dt;
        p.vx *= 0.985;
        p.vy *= 0.985;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const [px, py] = toScreen(layout, p.x, p.y);
      const k = p.life / p.max;
      const alpha = (p.kind === 'burst' ? 1 - k : Math.sin(k * Math.PI)) * (0.6 + 0.4 * Math.sin(p.life * 14));
      const size = p.size * (p.kind === 'burst' ? 3.2 : 2.6);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.drawImage(this.flare, px - size * 2, py - size * 2, size * 4, size * 4);
    }
    ctx.globalAlpha = 1;
    return busy || this.parts.length > 0;
  }
}
