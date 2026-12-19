export const INTRO_KEY = 'ada-intro';

/** Back and forward (`traverse`) go without it: phones already animate them with their own swipe. */
export function shouldUseCurtain(o: { motion: boolean; morph: boolean; samePage: boolean; hidden: boolean; traverse: boolean }): boolean {
  return o.motion && !o.morph && !o.samePage && !o.hidden && !o.traverse;
}

export function shouldPlayIntro(o: { isHome: boolean; motion: boolean; seen: boolean }): boolean {
  return o.isHome && o.motion && !o.seen;
}
