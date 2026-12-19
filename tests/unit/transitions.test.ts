import { describe, expect, it } from 'vitest';
import { shouldPlayIntro, shouldUseCurtain } from '../../src/scripts/transition-rules';

const phone = { motion: true, touch: true, morph: false, samePage: false, hidden: false, traverse: false };

describe('shouldUseCurtain', () => {
  it('closes the curtain between sections on phones and tablets when motion is allowed', () => {
    expect(shouldUseCurtain(phone)).toBe(true);
  });
  it('leaves computers their crossfade', () => {
    expect(shouldUseCurtain({ ...phone, touch: false })).toBe(false);
  });
  it('skips it for morph links, same-page jumps, hidden tabs and reduced motion', () => {
    expect(shouldUseCurtain({ ...phone, morph: true })).toBe(false);
    expect(shouldUseCurtain({ ...phone, samePage: true })).toBe(false);
    expect(shouldUseCurtain({ ...phone, hidden: true })).toBe(false);
    expect(shouldUseCurtain({ ...phone, motion: false })).toBe(false);
  });
  it('skips it for back and forward, which phones already animate with their own swipe', () => {
    expect(shouldUseCurtain({ ...phone, traverse: true })).toBe(false);
  });
});

describe('shouldPlayIntro', () => {
  it('plays once per session on the home page', () => {
    expect(shouldPlayIntro({ isHome: true, motion: true, seen: false })).toBe(true);
    expect(shouldPlayIntro({ isHome: true, motion: true, seen: true })).toBe(false);
    expect(shouldPlayIntro({ isHome: false, motion: true, seen: false })).toBe(false);
    expect(shouldPlayIntro({ isHome: true, motion: false, seen: false })).toBe(false);
  });
});
