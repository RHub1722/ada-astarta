export const INTRO_KEY = 'ada-intro';

/** The curtain between pages is for phones and tablets (`touch`: a touch screen is the main pointer);
 *  computers keep the view-transition crossfade. Back and forward (`traverse`) go without it: phones
 *  already animate them with their own swipe. */
export function shouldUseCurtain(o: { motion: boolean; touch: boolean; morph: boolean; samePage: boolean; hidden: boolean; traverse: boolean }): boolean {
  return o.motion && o.touch && !o.morph && !o.samePage && !o.hidden && !o.traverse;
}

/** A touch screen is the device's main pointer: phones and tablets, not touch laptops. */
export const TOUCH_QUERY = '(hover: none) and (pointer: coarse)';

export function shouldPlayIntro(o: { isHome: boolean; motion: boolean; seen: boolean }): boolean {
  return o.isHome && o.motion && !o.seen;
}
