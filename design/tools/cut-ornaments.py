"""Cut the gold ornaments out of the homepage mockup onto transparent backgrounds.

usage: python design/tools/cut-ornaments.py [mockup.png] [out-dir]
defaults: design/mockups/home.png -> src/assets/ornaments/

Writes
  title.png  - the name «Ада Астарта» with roses, stars and pendants (RGBA)
  crown.webp - the star filigree under the name, trimmed to the star and scrolls (RGBA)

The curtain folds in the mockup are vertical, so the velvet behind every pixel of a column is
estimated from clean rows above and below the block and interpolated in y. Gold and its glow are
always brighter than the velvet, so only the brighter part of each pixel is kept (colour-to-alpha
against that local velvet colour).

Boxes are measured on the 1754x896 mockup; a larger mockup with the same layout is scaled to it.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'design' / 'mockups' / 'home.png'
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / 'src' / 'assets' / 'ornaments'

REF_W = 1754
TITLE_BOX = (270, 100, 1490, 492)   # x0, y0, x1, y1 of the name with its filigree
CLEAN_TOP = (84, 98)                # velvet-only rows between the kicker and the block
CLEAN_BOTTOM = (494, 506)           # velvet-only rows between the block and the tagline
NOISE = 0.05                        # alpha below this is velvet texture, not ornament
CROWN_BOX = (330, 268, 905, 392)    # inside the title cut: the star filigree under the name
STAR_COLS = (232, 338)              # crown columns of the star, kept above the letter fragments
LETTER_ROWS = 33                    # crown rows above this hold bits of the letters' swashes
STEM = 8                            # straight line kept on each side of the scrolls
FADE = 12                           # the stem ends fade out over this many pixels


def smooth_columns(rows: np.ndarray, k: int) -> np.ndarray:
    pad = np.pad(rows, ((k, k), (0, 0)), mode='edge')
    kernel = np.ones(2 * k + 1) / (2 * k + 1)
    return np.stack([np.convolve(pad[:, c], kernel, mode='valid') for c in range(3)], axis=1)


def cut_title(im: np.ndarray, s: float) -> np.ndarray:
    x0, y0, x1, y1 = (round(v * s) for v in TITLE_BOX)
    t0, t1 = (round(v * s) for v in CLEAN_TOP)
    b0, b1 = (round(v * s) for v in CLEAN_BOTTOM)
    k = max(1, round(9 * s))
    bg_top = smooth_columns(np.median(im[t0:t1], axis=0), k)
    bg_bot = smooth_columns(np.median(im[b0:b1], axis=0), k)
    yt, yb = (t0 + t1) / 2, (b0 + b1) / 2
    t = ((np.arange(y0, y1) - yt) / (yb - yt))[:, None, None]
    bg = bg_top[None, x0:x1] * (1 - t) + bg_bot[None, x0:x1] * t
    diff = np.clip(im[y0:y1, x0:x1] - bg, 0, None)
    alpha = np.max(diff / np.maximum(255 - bg, 1), axis=2)
    alpha = np.clip((alpha - NOISE) / (1 - NOISE), 0, 1)
    fg = np.where(alpha[..., None] > 1e-3, bg + diff / np.maximum(alpha[..., None], 1e-3), 0)
    return np.dstack([np.clip(fg, 0, 255), alpha * 255]).astype(np.uint8)


def line_row(rgba: np.ndarray) -> int:
    """The straight line is the only thing in the leftmost columns."""
    return int(np.argmax(rgba[:, :60, 3].astype(float).sum(axis=1)))


def cut_crown(title: np.ndarray, s: float) -> np.ndarray:
    x0, y0, x1, y1 = (round(v * s) for v in CROWN_BOX)
    crown = title[y0:y1, x0:x1].copy()
    c0, c1 = (round(v * s) for v in STAR_COLS)
    top = round(LETTER_ROWS * s)
    keep = np.zeros(crown.shape[:2], bool)
    keep[top:, :] = True
    keep[:top, c0:c1] = True
    crown[~keep, 3] = 0
    # the rightmost star columns still catch the tip of a swash near the very top
    crown[: round(20 * s), round(322 * s):, 3] = 0
    l, t, r, b = Image.fromarray(crown, 'RGBA').getbbox()
    crown = crown[t:b, l:r]
    # trim the long straight line to a short stem on each side of the scrolls
    row = line_row(crown)
    band = max(1, round(6 * s))
    off_line = crown[..., 3].astype(float)
    off_line[row - band : row + band + 1, :] = 0
    cols = np.where(off_line.sum(axis=0) > 40 * s)[0]
    stem = round(STEM * s)
    crown = crown[:, max(0, cols.min() - stem) : cols.max() + stem + 1].astype(float)
    fade = round(FADE * s)
    ramp = np.ones(crown.shape[1])
    ramp[:fade] = np.linspace(0, 1, fade)
    ramp[-fade:] = np.linspace(1, 0, fade)
    crown[..., 3] *= ramp[None, :]
    return crown.astype(np.uint8)


def main() -> None:
    im = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float64)
    s = im.shape[1] / REF_W
    OUT.mkdir(parents=True, exist_ok=True)
    title = cut_title(im, s)
    Image.fromarray(title, 'RGBA').save(OUT / 'title.png', optimize=True)
    crown = cut_crown(title, s)
    Image.fromarray(crown, 'RGBA').save(OUT / 'crown.webp', quality=85, method=6)
    h, w = crown.shape[:2]
    print(f'title.png {title.shape[1]}x{title.shape[0]}')
    print(f'crown.webp {w}x{h}, line at y={line_row(crown)} (styles use the line at y/h and the width)')


if __name__ == '__main__':
    main()
