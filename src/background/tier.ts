export type Tier = 'off' | 'low' | 'full';

export interface TierInput {
  motion: boolean;
  deviceMemory?: number;
  cores?: number;
}

export function pickTier({ motion, deviceMemory, cores }: TierInput): Tier {
  if (!motion) return 'off';
  if ((deviceMemory !== undefined && deviceMemory < 4) || (cores !== undefined && cores < 4)) return 'low';
  return 'full';
}

export interface FxOptions {
  sway: boolean;
  light: boolean;
  glow: boolean;
  moonPulse: boolean;
  particleRate: number;
  minStarRadius: number;
}

export function fxOptions(tier: Tier, userDisabled: boolean): FxOptions {
  if (tier === 'full') return { sway: true, light: true, glow: true, moonPulse: true, particleRate: 9, minStarRadius: 0 };
  if (tier === 'low') return { sway: false, light: false, glow: true, moonPulse: true, particleRate: 3, minStarRadius: 0.004 };
  return { sway: false, light: false, glow: !userDisabled, moonPulse: false, particleRate: 0, minStarRadius: 0 };
}

export function fpsTooLow(frameMs: number[], minFps = 40): boolean {
  if (frameMs.length === 0) return false;
  const avg = frameMs.reduce((a, b) => a + b, 0) / frameMs.length;
  return 1000 / avg < minFps;
}

export function isSoftwareRenderer(name: string): boolean {
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}
