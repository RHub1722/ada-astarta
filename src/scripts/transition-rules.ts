export const INTRO_KEY = 'ada-intro';

export function shouldUseCurtain(o: { motion: boolean; morph: boolean; samePage: boolean; hidden: boolean }): boolean {
  return o.motion && !o.morph && !o.samePage && !o.hidden;
}

export function shouldPlayIntro(o: { isHome: boolean; motion: boolean; seen: boolean }): boolean {
  return o.isHome && o.motion && !o.seen;
}
