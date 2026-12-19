import { describe, expect, it } from 'vitest';
import { stepHeat, targetHeat } from '../../src/background/heat';
import { coverLayout, toScreen } from '../../src/background/layout';
import { fpsTooLow, fxOptions, isSoftwareRenderer, pickTier } from '../../src/background/tier';

describe('coverLayout', () => {
  it('fills a matching viewport exactly', () => {
    const l = coverLayout(1000, 500, 2000, 1000);
    expect(l.scale).toBe(0.5);
    expect(toScreen(l, 0.25, 0.5)).toEqual([250, 250]);
  });
  it('crops the sides on a portrait screen and keeps the centre centred', () => {
    const l = coverLayout(500, 1000, 1672, 941);
    expect(l.offX).toBeLessThan(0);
    const [x, y] = toScreen(l, 0.5, 0.5);
    expect(x).toBeCloseTo(250);
    expect(y).toBeCloseTo(500);
  });
});

describe('heat', () => {
  it('is full under the cursor and zero outside the reach', () => {
    expect(targetHeat(0, 2)).toBe(1);
    expect(targetHeat(74, 2)).toBe(0);
    expect(targetHeat(37, 2)).toBeCloseTo(0.5);
  });
  it('rises fast and fades slowly, snapping tiny values to zero', () => {
    expect(stepHeat(0, 1)).toBeCloseTo(0.18);
    expect(stepHeat(1, 0)).toBeCloseTo(0.96);
    expect(stepHeat(0.001, 0)).toBe(0);
  });
});

describe('tiers', () => {
  it('turns effects off without motion and lowers them on weak devices', () => {
    expect(pickTier({ motion: false })).toBe('off');
    expect(pickTier({ motion: true, deviceMemory: 2 })).toBe('low');
    expect(pickTier({ motion: true, cores: 2 })).toBe('low');
    expect(pickTier({ motion: true, deviceMemory: 8, cores: 8 })).toBe('full');
    expect(pickTier({ motion: true })).toBe('full');
  });
  it('keeps the hover glow for reduced motion but not when the visitor switched effects off', () => {
    expect(fxOptions('off', false).glow).toBe(true);
    expect(fxOptions('off', true).glow).toBe(false);
    expect(fxOptions('off', false).particleRate).toBe(0);
  });
  it('drops sway and light on the low tier and keeps only big stars', () => {
    const low = fxOptions('low', false);
    expect(low.sway).toBe(false);
    expect(low.light).toBe(false);
    expect(low.minStarRadius).toBeGreaterThan(0);
  });
  it('detects frame rates below 40 fps', () => {
    expect(fpsTooLow(Array(90).fill(16.7))).toBe(false);
    expect(fpsTooLow(Array(90).fill(33))).toBe(true);
    expect(fpsTooLow([])).toBe(false);
  });
});

describe('isSoftwareRenderer', () => {
  it('detects software rasterizers', () => {
    expect(isSoftwareRenderer('Google SwiftShader')).toBe(true);
    expect(isSoftwareRenderer('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)')).toBe(true);
    expect(isSoftwareRenderer('llvmpipe (LLVM 15.0.7, 256 bits)')).toBe(true);
    expect(isSoftwareRenderer('Microsoft Basic Render Driver')).toBe(true);
  });
  it('accepts hardware renderers', () => {
    expect(isSoftwareRenderer('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)')).toBe(false);
    expect(isSoftwareRenderer('Apple M2')).toBe(false);
    expect(isSoftwareRenderer('Adreno (TM) 730')).toBe(false);
  });
});
