export interface CoverLayout {
  scale: number;
  offX: number;
  offY: number;
  imgW: number;
  imgH: number;
}

/** Same maths as CSS `object-fit: cover; object-position: center`. */
export function coverLayout(viewW: number, viewH: number, imgW: number, imgH: number): CoverLayout {
  const scale = Math.max(viewW / imgW, viewH / imgH);
  return { scale, offX: (viewW - imgW * scale) / 2, offY: (viewH - imgH * scale) / 2, imgW, imgH };
}

export function toScreen(l: CoverLayout, nx: number, ny: number): [number, number] {
  return [l.offX + nx * l.imgW * l.scale, l.offY + ny * l.imgH * l.scale];
}
