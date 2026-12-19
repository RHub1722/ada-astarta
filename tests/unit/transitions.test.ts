import { describe, expect, it } from 'vitest';
import { shouldPlayIntro, shouldUseCurtain } from '../../src/scripts/transition-rules';

describe('shouldUseCurtain', () => {
  it('closes the curtain between sections when motion is allowed', () => {
    expect(shouldUseCurtain({ motion: true, morph: false, samePage: false, hidden: false, traverse: false })).toBe(true);
  });
  it('skips it for morph links, same-page jumps and reduced motion', () => {
    expect(shouldUseCurtain({ motion: true, morph: true, samePage: false, hidden: false, traverse: false })).toBe(false);
    expect(shouldUseCurtain({ motion: true, morph: false, samePage: true, hidden: false, traverse: false })).toBe(false);
    expect(shouldUseCurtain({ motion: true, morph: false, samePage: false, hidden: true, traverse: false })).toBe(false);
    expect(shouldUseCurtain({ motion: false, morph: false, samePage: false, hidden: false, traverse: false })).toBe(false);
  });
  it('skips it for back and forward, which phones already animate with their own swipe', () => {
    expect(shouldUseCurtain({ motion: true, morph: false, samePage: false, hidden: false, traverse: true })).toBe(false);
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
