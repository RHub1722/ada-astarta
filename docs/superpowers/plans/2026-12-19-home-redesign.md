# Homepage Redesign from the Mockup — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the homepage's first screen look like the user's mockup, and give the whole site the mockup's cartouche buttons, crowned gold-framed panels, framed pictures and cartouche platform links.

**Architecture:**
- **Images from the mockup.** A Python tool cuts two raster ornaments out of the mockup: the name with its filigree, and the star crown.
- **Vector frames.** Five small SVGs carry the vector frames.
- **Styles.** A new stylesheet, `src/styles/ornaments.css`, holds the shared frame system: `.btn`, `.panel`, `.framed`, platform links. It draws the frames with CSS `border-image` 9-slices, so pointed ends and corners never stretch. The hero styles live in `components.css`.
- **Script.** A small page module adds the cursor glow over the name.
- **Intro.** The intro becomes CSS animations keyed on `html[data-intro='playing']`.

**Tech Stack:**
- Astro 7.5 (`astro:assets` `Image` and `getImage`, ClientRouter) and TypeScript 6.
- Plain CSS: `border-image`, `mask`, and the individual `translate`/`scale` properties.
- Vitest 5 and Playwright 1.66 for tests.
- Python 3 with Pillow and numpy for the cut tool.

**Spec:** `docs/superpowers/specs/2026-12-19-home-redesign-design.md` (read it first; it is the authority). The parent site spec is `docs/superpowers/specs/2026-12-19-ada-astarta-site-design.md`.

## Global Constraints

### Environment and workflow

- **Branch.** Work on branch `feature/home-redesign` in `D:\AI\nastea-web`. Never push. Never touch `main`.
- **Node.** Run Node tools as `fnm exec --using=24 npm.cmd …` or `fnm exec --using=24 npx.cmd …`. In Git Bash the `.cmd` suffix is required. The system Node 20 is too old.
- **npm configuration.** Never change the global npm config. The project `.npmrc` already points at registry.npmjs.org. No new npm dependencies are needed.
- **Port 4400.** Playwright builds and serves the site on `127.0.0.1:4400` itself, and it reuses any server already listening there. That can mean testing a stale build.
  - Before a Playwright run, make sure nothing listens on port 4400.
  - Check with: `netstat -ano | grep ":4400 "` — expect no output.
- **Commits.** End every commit message with a `Co-Authored-By:` trailer that names the model that actually did the work, for example `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

### Design

- **Approved prototypes** — open them to compare the look; they are git-ignored, so never commit them:
  - `.superpowers/brainstorm/4515-1797709552/content/hero-v2.html`
  - `.superpowers/brainstorm/4515-1797709552/content/sections-v3.html`
- **Crown geometry.** `crown.webp` is exactly 381×121, and its straight line sits at y = 44. The styles depend on these numbers.
- **Button geometry.** The button frame `btn-frame.svg` has viewBox `0 0 120 80` with 44-unit caps. The 9-slice is `0 44 fill`, and the drawn cap width is `calc(var(--btn-h) * 44 / 80)`.
- **Panel geometry.** The panel SVGs have viewBox `0 0 120 120` with 40-unit slices drawn at 40px. The outer frame line is 4px below the panel's top edge.
- **Picture frame.** The picture frame `card-frame.svg` has viewBox `0 0 120 120` with 40-unit slices drawn at 18px, plus 9px padding.
- **No looping animation anywhere.** With reduced motion or the animations toggle off, nothing animates.
- **Copy.** The tagline keeps «шпили соборов». The heading text stays «Ада Астарта».

### Test commands

- Types: `fnm exec --using=24 npm.cmd run check` — expect 0 errors.
- Unit tests: `fnm exec --using=24 npm.cmd test` — all pass.
- End-to-end, one file: `fnm exec --using=24 npx.cmd playwright test tests/e2e/<file>.spec.ts`.
- End-to-end, everything: `fnm exec --using=24 npx.cmd playwright test` — 0 failed.

---

## File Structure

### Create

- `design/mockups/home.png` — the user's mockup, the source of the cut-outs.
- `design/tools/cut-ornaments.py` — cuts `title.png` and `crown.webp` out of the mockup.
- `src/assets/ornaments/` — `title.png`, `crown.webp`, `btn-frame.svg`, `btn-gem.svg`, `panel-fill.svg`, `panel-lines.svg`, `card-frame.svg`.
- `src/styles/ornaments.css` — cartouche button, crowned panel, framed picture, platform links.
- `src/components/Icon.astro` — inline book and Telegram icons for buttons.
- `src/scripts/hero.ts` — gold glow under the cursor over the name.

### Tests

- `tests/unit/ornaments.test.ts` — asset dimensions and viewBoxes the styles rely on.
- `tests/e2e/ornaments.spec.ts` — buttons, panels, frames and platform links.
- `tests/e2e/hero.spec.ts` — first screen.

### Modify

- `src/layouts/BaseLayout.astro` — import `ornaments.css`.
- `src/styles/global.css` — drop the old `.btn` and `.panel` rules and unused variables; add `--diamond`.
- `src/styles/motion.css` — drop the lace hover underline of `.btn`.
- `src/styles/components.css` — hero styles and intro animations; covers, news, teaser and platform rules.
- `src/components/PlatformLinks.astro` — cartouche links.
- `src/components/NewsCard.astro` — framed picture.
- `src/pages/index.astro` — new hero markup; framed teaser photo.
- `src/scripts/intro.ts` — CSS-driven intro without SplitText.
- `src/scripts/main.ts` — register the hero glow.
- `README.md` — ornaments section and known limits.

---

### Task 1: Ornament assets and the cut tool

**Files:**
- Create: `design/mockups/home.png` (copy of `F:\PO\Cosplay\New folder (6)\Ада_Астарта__Хроники_тьмы_и_шёлка.png`)
- Create: `design/tools/cut-ornaments.py`
- Create (generated): `src/assets/ornaments/title.png`, `src/assets/ornaments/crown.webp`
- Create: `src/assets/ornaments/btn-frame.svg`, `btn-gem.svg`, `panel-fill.svg`, `panel-lines.svg`, `card-frame.svg`
- Test: `tests/unit/ornaments.test.ts`

**Interfaces:**
- Produces:
  - `src/assets/ornaments/title.png` (1220×392 RGBA PNG) — consumed by Task 5;
  - `crown.webp` (381×121, alpha) — consumed by Task 3;
  - the SVGs: `btn-frame.svg` and `btn-gem.svg` for Task 2, `panel-fill.svg` and `panel-lines.svg` for Task 3, `card-frame.svg` for Task 4.

- [ ] **Step 1: Write the failing test** — create `tests/unit/ornaments.test.ts`:

```ts
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const dir = new URL('../../src/assets/ornaments/', import.meta.url);
const read = (name: string) => readFileSync(new URL(name, dir));

describe('ornaments cut from the mockup', () => {
  it('title.png is the 1220×392 RGBA name block', () => {
    const png = read('title.png');
    expect(png.subarray(12, 16).toString('latin1')).toBe('IHDR');
    expect(png.readUInt32BE(16)).toBe(1220);
    expect(png.readUInt32BE(20)).toBe(392);
    expect(png[25]).toBe(6); // colour type 6 = RGBA
  });

  it('crown.webp is the 381×121 filigree with alpha (the panel styles depend on these numbers)', () => {
    const webp = read('crown.webp');
    expect(webp.subarray(12, 16).toString('latin1')).toBe('VP8X');
    expect(webp[20] & 0x10).toBe(0x10); // alpha flag
    expect(webp.readUIntLE(24, 3) + 1).toBe(381);
    expect(webp.readUIntLE(27, 3) + 1).toBe(121);
  });

  it.each([
    ['btn-frame.svg', '0 0 120 80'],
    ['btn-gem.svg', '0 0 80 24'],
    ['panel-fill.svg', '0 0 120 120'],
    ['panel-lines.svg', '0 0 120 120'],
    ['card-frame.svg', '0 0 120 120'],
  ])('%s keeps the viewBox the 9-slice styles assume', (name, box) => {
    expect(read(name).toString('utf8')).toContain(`viewBox="${box}"`);
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `fnm exec --using=24 npm.cmd test -- tests/unit/ornaments.test.ts`
Expected: FAIL with `ENOENT` (no `src/assets/ornaments/`).

- [ ] **Step 3: Copy the mockup and write the cut tool**

```bash
mkdir -p design/mockups && cp "F:/PO/Cosplay/New folder (6)/Ада_Астарта__Хроники_тьмы_и_шёлка.png" design/mockups/home.png
```

Create `design/tools/cut-ornaments.py`:

```python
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
```

- [ ] **Step 4: Generate the raster ornaments**

Run: `python design/tools/cut-ornaments.py`
Expected output exactly:
```
title.png 1220x392
crown.webp 381x121, line at y=44 (styles use the line at y/h and the width)
```

- [ ] **Step 5: Write the five SVGs** (verbatim)

`src/assets/ornaments/btn-frame.svg`:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" width="120" height="80">
  <defs>
    <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#17275e"/>
      <stop offset="0.5" stop-color="#0d1843"/>
      <stop offset="1" stop-color="#091130"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff3c8"/>
      <stop offset="0.3" stop-color="#e6c372"/>
      <stop offset="0.55" stop-color="#a87b34"/>
      <stop offset="0.8" stop-color="#d9b25e"/>
      <stop offset="1" stop-color="#f6dc98"/>
    </linearGradient>
  </defs>
  <!-- outer frame: straight top and bottom, ends sweep out into a point; everything curved stays in x<44 or x>76 -->
  <path d="M30 8H90C95 8 98 11 98 16C98 30 106 38 117 40C106 42 98 50 98 64C98 69 95 72 90 72H30C25 72 22 69 22 64C22 50 14 42 3 40C14 38 22 30 22 16C22 11 25 8 30 8Z" fill="url(#fill)" stroke="url(#gold)" stroke-width="2.4" stroke-linejoin="round"/>
  <!-- inner line following the same shape -->
  <path d="M35 14.5H85C88.5 14.5 91.5 16.5 91.5 20.5C91.5 32 97 38 105 40C97 42 91.5 48 91.5 59.5C91.5 63.5 88.5 65.5 85 65.5H35C31.5 65.5 28.5 63.5 28.5 59.5C28.5 48 23 42 15 40C23 38 28.5 32 28.5 20.5C28.5 16.5 31.5 14.5 35 14.5Z" fill="none" stroke="#d9b25e" stroke-opacity="0.75" stroke-width="1"/>
  <!-- sparks in the points -->
  <path d="M9 36.6Q9.5 39.5 12.4 40Q9.5 40.5 9 43.4Q8.5 40.5 5.6 40Q8.5 39.5 9 36.6Z" fill="#fff3c8"/>
  <path d="M111 36.6Q111.5 39.5 114.4 40Q111.5 40.5 111 43.4Q110.5 40.5 107.6 40Q110.5 39.5 111 36.6Z" fill="#fff3c8"/>
</svg>
```

`src/assets/ornaments/btn-gem.svg`:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 24" width="80" height="24">
  <defs>
    <linearGradient id="glint" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff3c8" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#fffaf0"/>
      <stop offset="1" stop-color="#fff3c8" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff3c8"/>
      <stop offset="0.5" stop-color="#d9b25e"/>
      <stop offset="1" stop-color="#f6dc98"/>
    </linearGradient>
    <radialGradient id="halo">
      <stop offset="0" stop-color="#fff3c8" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#fff3c8" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <!-- light running along the frame line -->
  <ellipse cx="40" cy="12" rx="38" ry="5" fill="url(#halo)"/>
  <rect x="2" y="11.1" width="76" height="1.8" fill="url(#glint)"/>
  <!-- the gem: a rhombus with drawn-in sides and a spark inside -->
  <path d="M40 1.5C41.8 6.5 44.5 9.6 50 12C44.5 14.4 41.8 17.5 40 22.5C38.2 17.5 35.5 14.4 30 12C35.5 9.6 38.2 6.5 40 1.5Z" fill="#0d1843" stroke="url(#gold)" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M40 7.6Q40.7 11.3 44.4 12Q40.7 12.7 40 16.4Q39.3 12.7 35.6 12Q39.3 11.3 40 7.6Z" fill="#fff3c8"/>
</svg>
```

`src/assets/ornaments/panel-fill.svg`:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <!-- the panel's navy body, with drawn-in (concave) corners; the gold lines are panel-lines.svg -->
  <path d="M12 4H108A8 8 0 0 0 116 12V108A8 8 0 0 0 108 116H12A8 8 0 0 0 4 108V12A8 8 0 0 0 12 4Z" fill="#0b1540" fill-opacity="0.84"/>
</svg>
```

`src/assets/ornaments/panel-lines.svg`:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff3c8"/>
      <stop offset="0.35" stop-color="#d9b25e"/>
      <stop offset="0.65" stop-color="#a87b34"/>
      <stop offset="1" stop-color="#f0d189"/>
    </linearGradient>
  </defs>
  <!-- outer line with drawn-in (concave) corners, 4 units in from the edge -->
  <path d="M12 4H108A8 8 0 0 0 116 12V108A8 8 0 0 0 108 116H12A8 8 0 0 0 4 108V12A8 8 0 0 0 12 4Z" fill="none" stroke="url(#gold)" stroke-width="2.2"/>
  <!-- inner line, same shape -->
  <path d="M20 10H100A10 10 0 0 0 110 20V100A10 10 0 0 0 100 110H20A10 10 0 0 0 10 100V20A10 10 0 0 0 20 10Z" fill="none" stroke="#d9b25e" stroke-opacity="0.6" stroke-width="1"/>
  <!-- sparks in the corner notches -->
  <g fill="#fff3c8">
    <path d="M5.5 2Q6 5 9 5.5Q6 6 5.5 9Q5 6 2 5.5Q5 5 5.5 2Z"/>
    <path d="M114.5 2Q115 5 118 5.5Q115 6 114.5 9Q114 6 111 5.5Q114 5 114.5 2Z"/>
    <path d="M5.5 111Q6 114 9 114.5Q6 115 5.5 118Q5 115 2 114.5Q5 114 5.5 111Z"/>
    <path d="M114.5 111Q115 114 118 114.5Q115 115 114.5 118Q114 115 111 114.5Q114 114 114.5 111Z"/>
  </g>
</svg>
```

`src/assets/ornaments/card-frame.svg`:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <defs>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff3c8"/>
      <stop offset="0.35" stop-color="#d9b25e"/>
      <stop offset="0.65" stop-color="#a87b34"/>
      <stop offset="1" stop-color="#f0d189"/>
    </linearGradient>
  </defs>
  <path d="M14 4H106A10 10 0 0 0 116 14V106A10 10 0 0 0 106 116H14A10 10 0 0 0 4 106V14A10 10 0 0 0 14 4Z" fill="none" stroke="url(#gold)" stroke-width="3"/>
  <path d="M24 12H96A12 12 0 0 0 108 24V96A12 12 0 0 0 96 108H24A12 12 0 0 0 12 96V24A12 12 0 0 0 24 12Z" fill="none" stroke="#d9b25e" stroke-opacity="0.7" stroke-width="1.5"/>
  <g fill="#fff3c8">
    <path d="M6 1Q6.7 5.3 11 6Q6.7 6.7 6 11Q5.3 6.7 1 6Q5.3 5.3 6 1Z"/>
    <path d="M114 1Q114.7 5.3 119 6Q114.7 6.7 114 11Q113.3 6.7 109 6Q113.3 5.3 114 1Z"/>
    <path d="M6 109Q6.7 113.3 11 114Q6.7 114.7 6 119Q5.3 114.7 1 114Q5.3 113.3 6 109Z"/>
    <path d="M114 109Q114.7 113.3 119 114Q114.7 114.7 114 119Q113.3 114.7 109 114Q113.3 113.3 114 109Z"/>
  </g>
</svg>
```

- [ ] **Step 6: Run the test to verify it passes**

Run: `fnm exec --using=24 npm.cmd test -- tests/unit/ornaments.test.ts`
Expected: PASS (7 tests).

- [ ] **Step 7: Commit**

```bash
git add design/mockups/home.png design/tools/cut-ornaments.py src/assets/ornaments tests/unit/ornaments.test.ts
git commit -m "feat: ornaments cut from the homepage mockup, frame SVGs and the cut tool"
```

---

### Task 2: Cartouche button, site-wide

**Files:**
- Create: `src/styles/ornaments.css`
- Modify: `src/layouts/BaseLayout.astro:9` (import order)
- Modify: `src/styles/global.css:59-60` (remove the old `.btn` rules)
- Modify: `src/styles/motion.css:19-20` (remove the lace hover underline)
- Test: `tests/e2e/ornaments.spec.ts`

**Interfaces:**
- Consumes: `src/assets/ornaments/btn-frame.svg`, `btn-gem.svg` (Task 1).
- Produces:
  - `.btn`, a cartouche with the custom property `--btn-h` (default `3.3rem`). Size variants only set `--btn-h`, `min-width` and `font-size`.
  - `.btn svg` styles the inline icons from Task 5.
  - `src/styles/ornaments.css` itself, which Tasks 3 and 4 append to.

- [ ] **Step 1: Write the failing test** — create `tests/e2e/ornaments.spec.ts`:

```ts
import { expect, test } from '@playwright/test';

const cssOf = (locator: import('@playwright/test').Locator, prop: string, pseudo?: string) =>
  locator.evaluate((el, [p, ps]) => getComputedStyle(el, ps ?? null).getPropertyValue(p), [prop, pseudo] as const);

test('buttons are gold cartouches with gems that never wrap', async ({ page }) => {
  await page.goto('/about/');
  const btn = page.getByRole('link', { name: 'Связаться' });
  await expect(btn).toHaveCSS('white-space', 'nowrap');
  expect(await cssOf(btn, 'border-image-source')).toContain('url(');
  expect(await cssOf(btn, 'background-image', '::before')).toContain('url(');
  expect(await cssOf(btn, 'background-image', '::after')).toContain('url(');
});

test('a <button> gets the same cartouche as a link', async ({ page }) => {
  await page.goto('/net-takoy-stranicy/');
  const btn = page.getByRole('button', { name: 'Поиск по сайту' });
  expect(await cssOf(btn, 'border-image-source')).toContain('url(');
  await expect(btn).toHaveCSS('white-space', 'nowrap');
});
```

- [ ] **Step 2: Run it to verify it fails**

Make sure nothing listens on port 4400, then run: `fnm exec --using=24 npx.cmd playwright test tests/e2e/ornaments.spec.ts --project=desktop`
Expected: FAIL — `white-space` is `normal` and `border-image-source` is `none`.

- [ ] **Step 3: Create `src/styles/ornaments.css`**

```css
/* Frame system from the homepage mockup: cartouche buttons, crowned panels, framed pictures.
   Frames are border-image 9-slices, so pointed ends and corners keep their shape at any size. */

/* Cartouche button: btn-frame.svg is 120×80 with 44-unit caps; only the straight middle stretches. */
.btn {
  --btn-h: 3.3rem;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.8em;
  height: var(--btn-h);
  min-width: 11rem;
  margin-block: 0.35rem;
  padding: 0 0.5em;
  border-style: solid;
  border-width: 0 calc(var(--btn-h) * 44 / 80);
  border-image: url('../assets/ornaments/btn-frame.svg') 0 44 fill / 0 calc(var(--btn-h) * 44 / 80) stretch;
  background: none;
  color: #f4ead0;
  font-family: var(--font-display);
  font-size: 0.8rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  text-decoration: none;
  white-space: nowrap;
  text-shadow: 0 1px 2px #000;
  cursor: pointer;
  filter: drop-shadow(0 6px 10px rgb(0 0 0 / 0.55)) drop-shadow(0 0 5px rgb(217 178 94 / 0.2));
  transition: filter 0.35s ease, color 0.35s ease;
}
/* gems sit on the top and bottom outer lines (y = 8 of 80), with light running along the gold */
.btn::before,
.btn::after {
  content: '';
  position: absolute;
  left: 50%;
  width: calc(var(--btn-h) * 1.25);
  height: calc(var(--btn-h) * 30 / 80);
  translate: -50% 0;
  background: url('../assets/ornaments/btn-gem.svg') center / contain no-repeat;
  opacity: 0.92;
  pointer-events: none;
  transition: scale 0.35s ease, opacity 0.35s ease;
}
.btn::before { top: calc(var(--btn-h) * -7 / 80); }
.btn::after { bottom: calc(var(--btn-h) * -7 / 80); }
.btn:hover {
  color: #fffaf0;
  filter: drop-shadow(0 6px 10px rgb(0 0 0 / 0.55)) drop-shadow(0 0 12px rgb(243 214 138 / 0.5));
}
.btn:hover::before,
.btn:hover::after { scale: 1.25; opacity: 1; }
.btn svg {
  flex: none;
  width: 1.45em;
  height: 1.45em;
  fill: #ecc979;
  filter: drop-shadow(0 1px 1px #000) drop-shadow(0 0 4px rgb(243 214 138 / 0.4));
}
```

- [ ] **Step 4: Wire it in and remove the old button styles**

In `src/layouts/BaseLayout.astro`, right after `import '../styles/components.css';` add:

```astro
import '../styles/ornaments.css';
```

In `src/styles/global.css` delete these two lines (59–60):

```css
.btn { position: relative; display: inline-flex; align-items: center; gap: 0.5em; padding: 0.65em 1.4em; border: 1px solid var(--gold); border-radius: 999px; background: rgb(13 22 54 / 0.6); color: var(--gold-light); font-family: var(--font-display); font-size: 0.78rem; letter-spacing: 0.25em; text-transform: uppercase; text-decoration: none; cursor: pointer; }
.btn:hover { background: rgb(217 178 94 / 0.12); color: var(--lace); }
```

In `src/styles/motion.css` delete these two lines (19–20):

```css
.btn::after { content: ''; position: absolute; right: 12%; bottom: -8px; left: 12%; height: 8px; background: var(--lace-edge) repeat-x center / 16px 8px; clip-path: inset(0 100% 0 0); transition: clip-path 0.5s ease; }
.btn:hover::after, .btn:focus-visible::after { clip-path: inset(0 0 0 0); }
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `fnm exec --using=24 npx.cmd playwright test tests/e2e/ornaments.spec.ts`
Expected: PASS (2 tests × desktop and mobile).

- [ ] **Step 6: Commit**

```bash
git add src/styles/ornaments.css src/layouts/BaseLayout.astro src/styles/global.css src/styles/motion.css tests/e2e/ornaments.spec.ts
git commit -m "feat: cartouche buttons from the mockup, site-wide"
```

---

### Task 3: Crowned panel and section headings, site-wide

**Files:**
- Modify: `src/styles/global.css:2-17` (variables), `:56-57` (old `.panel` rules)
- Modify: `src/styles/ornaments.css` (append)
- Test: `tests/e2e/ornaments.spec.ts` (append)

**Interfaces:**
- Consumes: `crown.webp`, `panel-fill.svg`, `panel-lines.svg` (Task 1); `ornaments.css` (Task 2).
- Produces:
  - `--diamond`, a CSS variable on `:root`: a 10×10 gold rhombus data-URI used as a background layer. Task 5 uses it for the hero kicker.
  - `.panel`, the crowned framed panel.
  - Headings: `.panel > h2:first-child` is centred between diamond-ended lines.

- [ ] **Step 1: Write the failing test** — append to `tests/e2e/ornaments.spec.ts`:

```ts
test('panels are crowned with the filigree and their lines break around it', async ({ page }) => {
  await page.goto('/contacts/');
  const panel = page.locator('.panel').first();
  const crown = await cssOf(panel, 'background-image', '::before');
  expect(crown.match(/url\(/g)?.length).toBe(3); // crown + the two diamonds ending the broken lines
  expect(await cssOf(panel, 'border-image-source', '::after')).toContain('url(');
  expect(await cssOf(panel, 'mask-image', '::after')).toContain('linear-gradient');
  expect(await cssOf(panel, 'backdrop-filter')).toBe('none');
  await expect(panel.locator('h2').first()).toHaveCSS('justify-content', 'center');
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `fnm exec --using=24 npx.cmd playwright test tests/e2e/ornaments.spec.ts -g "crowned" --project=desktop`
Expected: FAIL. The current `::before` is the lace edge, a single data URI, so `match` finds 1 `url(` instead of 3.

- [ ] **Step 3: Replace the panel rules and variables in `global.css`**

Delete these lines (56–57):

```css
.panel { position: relative; margin-block: 2rem; padding: clamp(1.2rem, 3vw, 2.2rem); border: 1px solid var(--line); border-radius: var(--radius); background: var(--panel); backdrop-filter: blur(6px); }
.panel::before { content: ''; position: absolute; left: 14px; right: 14px; top: -9px; height: 10px; background: var(--lace-edge) repeat-x; opacity: 0.85; pointer-events: none; }
```

In `:root`, delete the now-unused `--panel`, `--line`, `--radius` and `--lace-edge` lines. First run `grep -rn "var(--panel)\|var(--line)\|var(--radius)\|var(--lace-edge)" src`. After the deletion above, and Task 2's removal of the `.btn::after` lace, it must print nothing. Then add in their place:

```css
  --diamond: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'%3E%3Cpath d='M5 0l5 5-5 5-5-5z' fill='%23d9b25e'/%3E%3C/svg%3E");
```

- [ ] **Step 4: Append the panel to `src/styles/ornaments.css`**

```css
/* Crowned panel: navy body with drawn-in corners (panel-fill.svg), a double gold line on ::after
   (panel-lines.svg) that breaks around the crown, and the mockup's star filigree on ::before.
   crown.webp is 381×121 with its straight line at y = 44; that line sits on the outer frame line,
   4px below the panel's top edge. Sizes are in vw, not %, because % in `top` resolves against height. */
.panel {
  --crown-w: clamp(200px, 32vw, 360px);
  --crown-gap: 20px;
  --crown-span: calc(var(--crown-w) + 2 * var(--crown-gap));
  --crown-line: calc(var(--crown-w) * 44 / 381);
  position: relative;
  margin-block: 4.2rem;
  padding: 4.4rem clamp(1.2rem, 4vw, 3rem) clamp(1.6rem, 3vw, 2.8rem);
  border: 0 solid transparent;
  border-image: url('../assets/ornaments/panel-fill.svg') 40 fill / 40px / 0 stretch;
}
.panel::after {
  --gap-mask: linear-gradient(90deg, #000 calc(50% - var(--crown-span) / 2), transparent 0 calc(50% + var(--crown-span) / 2), #000 0) top / 100% 16px no-repeat, linear-gradient(#000 0 0) 0 16px / 100% calc(100% - 16px) no-repeat;
  content: '';
  position: absolute;
  inset: 0;
  border: 0 solid transparent;
  border-image: url('../assets/ornaments/panel-lines.svg') 40 / 40px / 0 stretch;
  pointer-events: none;
  -webkit-mask: var(--gap-mask);
  mask: var(--gap-mask);
}
.panel::before {
  content: '';
  position: absolute;
  top: calc(4px - var(--crown-line));
  left: 50%;
  width: var(--crown-span);
  height: calc(var(--crown-w) * 121 / 381);
  translate: -50% 0;
  background:
    url('../assets/ornaments/crown.webp') center top / var(--crown-w) auto no-repeat,
    var(--diamond) left 0 top calc(var(--crown-line) - 4.5px) / 9px 9px no-repeat,
    var(--diamond) right 0 top calc(var(--crown-line) - 4.5px) / 9px 9px no-repeat;
  filter: drop-shadow(0 0 6px rgb(243 214 138 / 0.35));
  pointer-events: none;
}

/* section heading: centred between gold lines that end in diamonds next to the text */
.panel > h2:first-child { display: flex; align-items: center; justify-content: center; gap: 1rem; text-align: center; }
.panel > h2:first-child::before,
.panel > h2:first-child::after {
  content: '';
  flex: none;
  width: clamp(2rem, 8vw, 6rem);
  height: 10px;
  background: var(--diamond) right center / 9px 9px no-repeat, linear-gradient(90deg, transparent, var(--gold)) left center / calc(100% - 13px) 1px no-repeat;
}
.panel > h2:first-child::after {
  background: var(--diamond) left center / 9px 9px no-repeat, linear-gradient(270deg, transparent, var(--gold)) right center / calc(100% - 13px) 1px no-repeat;
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `fnm exec --using=24 npx.cmd playwright test tests/e2e/ornaments.spec.ts tests/e2e/filters.spec.ts`
Expected: PASS. `filters.spec.ts` proves the filtered panels on the characters page still show fully.

- [ ] **Step 6: Commit**

```bash
git add src/styles/global.css src/styles/ornaments.css tests/e2e/ornaments.spec.ts
git commit -m "feat: crowned gold-framed panels with centred section headings, site-wide"
```

---

### Task 4: Framed pictures and cartouche platform links

**Files:**
- Modify: `src/styles/ornaments.css` (append)
- Modify: `src/styles/components.css:16` (`.book-cover`), `:60` (`.news-card img`), `:69` (`.teaser img`), `:71-75` (platform links)
- Modify: `src/components/NewsCard.astro` (wrap the picture)
- Modify: `src/pages/index.astro:42` (wrap the teaser photo)
- Modify: `src/components/PlatformLinks.astro`
- Test: `tests/e2e/ornaments.spec.ts` (append)

**Interfaces:**
- Consumes:
  - `card-frame.svg` (Task 1);
  - `.btn` and `--btn-h` (Task 2);
  - from earlier work: `PlatformLinks` props `items: readonly LinkItem[]`, where `LinkItem` is `{ label: string; host?: string; href: string }` from `src/lib/types.ts`.
- Produces:
  - `.framed`, a picture frame;
  - `.btn-sm`, a small cartouche;
  - `.teaser-photo`, which clips the parallax photo.

- [ ] **Step 1: Write the failing test** — append to `tests/e2e/ornaments.spec.ts`:

```ts
test('book covers, news pictures and the cosplay teaser sit in gold frames', async ({ page }) => {
  await page.goto('/');
  for (const selector of ['.book-cover', '.news-card .framed', '.teaser .framed']) {
    expect(await cssOf(page.locator(selector).first(), 'border-image-source'), selector).toContain('url(');
  }
  await expect(page.locator('.teaser .framed')).toHaveCSS('overflow', 'hidden');
});

test('platform links are small cartouches that open in a new tab', async ({ page }) => {
  await page.goto('/contacts/');
  const link = page.getByRole('link', { name: 'Author.Today', exact: true }).first();
  await expect(link).toHaveClass(/\bbtn\b/);
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener');
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `fnm exec --using=24 npx.cmd playwright test tests/e2e/ornaments.spec.ts -g "frames|platform" --project=desktop`
Expected: FAIL. `.book-cover` has `border-image-source: none`, and no link is named exactly «Author.Today», because today its name includes the host.

- [ ] **Step 3: Append the frame and platform styles to `src/styles/ornaments.css`**

```css
/* Framed picture: double gold line with drawn-in corners and sparks (card-frame.svg, 40-unit slices at 18px). */
.framed,
.book-cover {
  padding: 9px;
  border: 0 solid transparent;
  border-image: url('../assets/ornaments/card-frame.svg') 40 / 18px / 0 stretch;
  filter: drop-shadow(0 14px 22px rgb(0 0 0 / 0.55));
}
.book-cover .book-glint { inset: 9px; }

/* platform links: a centred, wrapping row of small cartouches */
.btn-sm { --btn-h: 3.2rem; min-width: 0; }
.platform-links { display: flex; flex-wrap: wrap; justify-content: center; gap: 1.2rem 1.6rem; margin: 0; padding: 0; list-style: none; }
```

- [ ] **Step 4: Update `src/styles/components.css`**

Replace line 16:
```css
.book-cover { position: relative; overflow: hidden; border-radius: 6px; box-shadow: 0 18px 40px rgb(0 0 0 / 0.5), 0 0 0 1px rgb(217 178 94 / 0.35); }
```
with:
```css
.book-cover { position: relative; overflow: hidden; }
```

Delete line 60: `.news-card img { border-radius: 8px; }`

Replace line 69:
```css
.teaser img { border-radius: 10px; }
```
with:
```css
/* the frame clips the photo; the 1.12 scale hides its ±5% parallax at the edges */
.teaser-photo { overflow: hidden; }
.teaser-photo img { scale: 1.12; }
```

Delete lines 71–75 (the old `.platform-links`, `.platform-links a`, `.platform-glyph`, `.platform-label`, `.platform-host` rules).

- [ ] **Step 5: Wrap the pictures and rewrite `PlatformLinks`**

In `src/components/NewsCard.astro` replace:
```astro
        <Image src={entry.data.image} alt={entry.data.imageAlt ?? ''} width={720} />
```
with:
```astro
        <div class="framed"><Image src={entry.data.image} alt={entry.data.imageAlt ?? ''} width={720} /></div>
```

In `src/pages/index.astro` replace:
```astro
        <Image src={featured.data.photos[0].src} alt={featured.data.photos[0].alt} width={640} data-parallax />
```
with:
```astro
        <div class="framed teaser-photo"><Image src={featured.data.photos[0].src} alt={featured.data.photos[0].alt} width={640} data-parallax /></div>
```

Replace the body of `src/components/PlatformLinks.astro` (keep its frontmatter as is):
```astro
<ul class="platform-links">
  {
    items.map((item) => (
      <li>
        <a class="btn btn-sm" href={item.href} target="_blank" rel="noopener">{item.label}</a>
      </li>
    ))
  }
</ul>
```

- [ ] **Step 6: Run the tests to verify they pass**

Run: `fnm exec --using=24 npx.cmd playwright test tests/e2e/ornaments.spec.ts tests/e2e/books.spec.ts tests/e2e/transitions.spec.ts`
Expected: PASS. `books.spec.ts` and `transitions.spec.ts` cover the cover tilt and the cover morph between the list and the book page.

- [ ] **Step 7: Commit**

```bash
git add src/styles/ornaments.css src/styles/components.css src/components/NewsCard.astro src/components/PlatformLinks.astro src/pages/index.astro tests/e2e/ornaments.spec.ts
git commit -m "feat: gold frames on covers, news and the cosplay teaser; platform links as cartouches"
```

---

### Task 5: The first screen from the mockup

**Files:**
- Create: `src/components/Icon.astro`
- Create: `src/scripts/hero.ts`
- Modify: `src/pages/index.astro:1-26` (imports and the hero section)
- Modify: `src/styles/components.css:8-11` (hero rules)
- Modify: `src/scripts/intro.ts` (whole file)
- Modify: `src/scripts/main.ts`
- Test: `tests/e2e/hero.spec.ts`

**Interfaces:**
- Consumes:
  - `src/assets/ornaments/title.png` (Task 1);
  - `.btn` and `--btn-h` (Task 2);
  - `--diamond` (Task 3);
  - existing: `onPage(init, { defer })` from `src/scripts/lifecycle.ts`, `motionAllowed()` from `src/lib/motion.ts`, `shouldPlayIntro` and `INTRO_KEY` from `src/scripts/transition-rules.ts`, `whenBackgroundReady()` from `src/background`.
- Produces:
  - `initHeroGlow(): () => void` in `src/scripts/hero.ts`;
  - the `<Icon name="book" | "telegram" />` component;
  - `data-intro` keeps its values `playing` / `played` / `skipped`.

- [ ] **Step 1: Write the failing test** — create `tests/e2e/hero.spec.ts`:

```ts
import { expect, test } from '@playwright/test';

test('the name is the mockup picture inside a real heading', async ({ page }) => {
  await page.goto('/');
  const h1 = page.getByRole('heading', { level: 1, name: 'Ада Астарта' });
  await expect(h1).toBeVisible();
  const img = h1.locator('img');
  await expect(img).toHaveAttribute('alt', '');
  await expect.poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('.hero-actions .btn svg')).toHaveCount(2);
});

test('gold lights up under the mouse over the name', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no mouse on phones');
  await page.goto('/');
  const box = (await page.locator('.hero-title').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width / 2 + 12, box.y + box.height / 2, { steps: 3 });
  await expect.poll(() => page.locator('.title-glow').evaluate((el) => (el as HTMLElement).style.getPropertyValue('--mx'))).toMatch(/px$/);
});

test.describe('on a 375px phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('the hero buttons fit without sideways scrolling', async ({ page }) => {
    await page.goto('/');
    for (const btn of await page.locator('.hero-actions .btn').all()) {
      const box = (await btn.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(375);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  });
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the name is static: no glint, no glow', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.title-glint')).toBeHidden();
    await expect(page.locator('.title-glow')).toBeHidden();
    await expect(page.locator('.hero-title img')).toHaveCSS('opacity', '1');
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `fnm exec --using=24 npx.cmd playwright test tests/e2e/hero.spec.ts --project=desktop`
Expected: FAIL. The heading holds no `img`, and `.title-glow` does not exist.

- [ ] **Step 3: Create `src/components/Icon.astro`**

```astro
---
interface Props {
  name: 'book' | 'telegram';
}

const { name } = Astro.props;
const PATHS = {
  book: 'M12 6.5C10.3 5.2 7.9 4.5 5 4.5c-1 0-2 .1-3 .3v13.4c1-.2 2-.3 3-.3 2.9 0 5.3.7 7 2 1.7-1.3 4.1-2 7-2 1 0 2 .1 3 .3V4.8c-1-.2-2-.3-3-.3-2.9 0-5.3.7-7 2Zm-1 11.4c-1.6-.8-3.6-1.2-6-1.2-.7 0-1.3 0-2 .1V6.5c.7-.1 1.3-.1 2-.1 2.4 0 4.4.5 6 1.5v10Zm10-1.1c-.7-.1-1.3-.1-2-.1-2.4 0-4.4.4-6 1.2v-10c1.6-1 3.6-1.5 6-1.5.7 0 1.3 0 2 .1v10.3Z',
  telegram: 'M21.5 3.6 2.9 10.8c-1.3.5-1.2 1.2-.2 1.5l4.8 1.5 1.8 5.6c.2.6.4.8.8.8s.6-.2.9-.5l2.4-2.3 4.9 3.6c.9.5 1.5.2 1.8-.8l3.2-15.2c.3-1.3-.5-1.9-1.6-1.4ZM9.6 14.1l9.1-5.7c.4-.3.8-.1.5.2l-7.7 7-.3 3.3-1.6-4.8Z',
} as const;
---

<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={PATHS[name]} /></svg>
```

- [ ] **Step 4: Replace the hero in `src/pages/index.astro`**

Change the first import line from `import { Image } from 'astro:assets';` to:
```astro
import { getImage, Image } from 'astro:assets';
import titleArt from '../assets/ornaments/title.png';
import Icon from '../components/Icon.astro';
```

After `const featured = shoots[0];` add:
```astro
// the glow and glint layers are masked by the title picture, so light lands only on the gold
const titleMask = await getImage({ src: titleArt, width: 640, format: 'webp' });
```

Replace the whole `<section class="hero" …>…</section>` block with:
```astro
  <section class="hero" aria-labelledby="hero-title">
    <p class="kicker hero-kicker" data-intro-fade>{site.kicker}</p>
    <h1 id="hero-title" class="hero-title" data-intro-title style={`--title-mask: url("${titleMask.src}")`}>
      <span class="visually-hidden">{site.author}</span>
      <Image src={titleArt} alt="" widths={[640, 1220]} sizes="min(80vw, 1060px)" format="webp" loading="eager" fetchpriority="high" />
      <span class="title-glow" aria-hidden="true"></span>
      <span class="title-glint" aria-hidden="true"></span>
    </h1>
    <p class="hero-tagline" data-intro-fade>{site.tagline}</p>
    <div class="hero-actions" data-intro-fade>
      <a class="btn" href={routes.books()}><Icon name="book" />Книги</a>
      <a class="btn" href={site.telegram.href} target="_blank" rel="noopener"><Icon name="telegram" />Telegram-канал</a>
    </div>
  </section>
```

- [ ] **Step 5: Replace the hero rules in `src/styles/components.css`**

Replace lines 8–11 (the old `.hero`, `.hero-title`, `.hero-tagline` and `.hero-actions` rules) with:
```css
.hero { display: grid; gap: 1.1rem; justify-items: center; place-content: center; min-height: calc(100svh - var(--header-h)); padding: 1rem 0 clamp(5rem, 18vh, 12rem); text-align: center; }
/* kicker between two gold lines that end in diamonds next to the text */
.hero-kicker { display: flex; align-items: center; gap: 1.1em; margin: 0; color: var(--gold-light); font-size: 0.82rem; letter-spacing: 0.42em; }
.hero-kicker::before,
.hero-kicker::after { content: ''; flex: none; width: clamp(2.5rem, 9vw, 7.5rem); height: 9px; background: var(--diamond) right center / 8px 8px no-repeat, linear-gradient(90deg, transparent, var(--gold)) left center / calc(100% - 12px) 1px no-repeat; transform-origin: right center; }
.hero-kicker::after { background: var(--diamond) left center / 8px 8px no-repeat, linear-gradient(270deg, transparent, var(--gold)) right center / calc(100% - 12px) 1px no-repeat; transform-origin: left center; }
/* the name: the mockup picture; glow and glint are masked by it (--title-mask is set in index.astro) */
.hero-title { position: relative; width: min(80vw, 1060px); margin: 0; line-height: 0; }
.hero-title img { width: 100%; height: auto; }
.title-glow,
.title-glint { position: absolute; inset: 0; pointer-events: none; mix-blend-mode: screen; -webkit-mask: var(--title-mask) center / 100% 100% no-repeat; mask: var(--title-mask) center / 100% 100% no-repeat; }
.title-glow { background: radial-gradient(circle 110px at var(--mx, -999px) var(--my, -999px), rgb(255 246 214 / 0.95), rgb(243 214 138 / 0.35) 45%, transparent 70%); }
.title-glint { background: linear-gradient(105deg, transparent 42%, rgb(255 250 232 / 0.95) 50%, transparent 58%) 130% 0 / 250% 100% no-repeat; }
html[data-motion='off'] .title-glow,
html[data-motion='off'] .title-glint { display: none; }
@media not ((hover: hover) and (pointer: fine)) { .title-glow { display: none; } }
.hero-tagline { max-width: 36em; margin: 0.4rem 0 0.6rem; font-size: clamp(1.05rem, 1.6vw, 1.3rem); font-style: italic; text-shadow: 0 2px 12px #000; }
.hero-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 1.4rem 2.4rem; }
.hero-actions .btn { --btn-h: 4.8rem; min-width: min(23rem, 100%); font-size: 1.2rem; letter-spacing: 0.2em; }
@media (max-width: 480px) { .hero-actions .btn { --btn-h: 3.8rem; gap: 0.6em; font-size: 0.9rem; letter-spacing: 0.12em; } }

/* intro (home, first visit, motion on): the name brightens from a faint glow (never below 0.15, so it
   still counts for LCP), one glint crosses the gold, the kicker lines grow, the rest fades up */
html[data-intro='playing'] .hero-title img { animation: title-rise 1.2s ease-out both; }
html[data-intro='playing'] .title-glint { animation: title-glint 1.6s 0.9s ease-in-out both; }
html[data-intro='playing'] .hero-kicker::before,
html[data-intro='playing'] .hero-kicker::after { animation: kicker-line 0.9s 0.2s ease-out both; }
html[data-intro='playing'] [data-intro-fade] { animation: intro-fade 0.8s ease-out both; }
html[data-intro='playing'] .hero-tagline[data-intro-fade] { animation-delay: 0.5s; }
html[data-intro='playing'] .hero-actions[data-intro-fade] { animation-delay: 0.7s; }
@keyframes title-rise { from { opacity: 0.15; filter: blur(3px) brightness(1.6); } }
@keyframes title-glint { from { background-position: 130% 0; } to { background-position: -30% 0; } }
@keyframes kicker-line { from { scale: 0 1; } }
@keyframes intro-fade { from { opacity: 0; translate: 0 10px; } }
```

- [ ] **Step 6: Rewrite `src/scripts/intro.ts`**

```ts
import { whenBackgroundReady } from '../background';
import { motionAllowed } from '../lib/motion';
import { INTRO_KEY, shouldPlayIntro } from './transition-rules';

/** The longest intro animation: the glint starts at 0.9 s and runs 1.6 s (components.css). */
const INTRO_MS = 2600;

export function initIntro(): () => void {
  const root = document.documentElement;
  const isHome = document.body.dataset.page === 'home';
  let seen = false;
  try {
    seen = sessionStorage.getItem(INTRO_KEY) === 'seen';
  } catch {
    seen = true;
  }
  if (!shouldPlayIntro({ isHome, motion: motionAllowed(), seen })) {
    root.classList.remove('intro-pending');
    if (isHome) root.dataset.intro = 'skipped';
    return () => {};
  }
  try {
    sessionStorage.setItem(INTRO_KEY, 'seen');
  } catch {
    // ignore
  }
  // the animations themselves live in components.css and run while data-intro is 'playing'
  root.dataset.intro = 'playing';
  root.classList.remove('intro-pending');
  void whenBackgroundReady().then((bg) => bg.igniteSequence(1.6));
  const done = window.setTimeout(() => {
    root.dataset.intro = 'played';
  }, INTRO_MS);
  return () => {
    window.clearTimeout(done);
    if (root.dataset.intro === 'playing') root.dataset.intro = 'played';
  };
}
```

- [ ] **Step 7: Create `src/scripts/hero.ts` and register it**

```ts
import { motionAllowed } from '../lib/motion';

/** Gold under the mouse lights up over the hero name, like the curtain stars (fine pointers, motion on). */
export function initHeroGlow(): () => void {
  const hero = document.querySelector<HTMLElement>('.hero');
  const glow = hero?.querySelector<HTMLElement>('.title-glow');
  const title = glow?.parentElement;
  if (!hero || !glow || !title) return () => {};
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  let frame = 0;
  let x = 0;
  let y = 0;
  const paint = () => {
    frame = 0;
    const r = title.getBoundingClientRect();
    glow.style.setProperty('--mx', `${Math.round(x - r.left)}px`);
    glow.style.setProperty('--my', `${Math.round(y - r.top)}px`);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !fine.matches || !motionAllowed()) return;
    x = e.clientX;
    y = e.clientY;
    if (!frame) frame = requestAnimationFrame(paint);
  };
  const onLeave = () => {
    glow.style.removeProperty('--mx');
    glow.style.removeProperty('--my');
  };
  hero.addEventListener('pointermove', onMove, { passive: true });
  hero.addEventListener('pointerleave', onLeave);
  return () => {
    cancelAnimationFrame(frame);
    hero.removeEventListener('pointermove', onMove);
    hero.removeEventListener('pointerleave', onLeave);
  };
}
```

In `src/scripts/main.ts` add `import { initHeroGlow } from './hero';` next to the other imports (alphabetical, after `./header`), and after `onPage(initFlip, { defer: true });` add:
```ts
onPage(initHeroGlow, { defer: true });
```

- [ ] **Step 8: Run the tests to verify they pass**

Run: `fnm exec --using=24 npm.cmd run check`. Expected: 0 errors.

Run: `fnm exec --using=24 npx.cmd playwright test tests/e2e/hero.spec.ts tests/e2e/transitions.spec.ts tests/e2e/pages.spec.ts tests/e2e/motion.spec.ts`. Expected: PASS. The intro still reaches `played`, and the level-1 heading text is still «Ада Астарта».

- [ ] **Step 9: Commit**

```bash
git add src/components/Icon.astro src/scripts/hero.ts src/scripts/intro.ts src/scripts/main.ts src/pages/index.astro src/styles/components.css tests/e2e/hero.spec.ts
git commit -m "feat: homepage first screen from the mockup: cut-out name, glint, cursor glow, icon cartouches"
```

---

### Task 6: Documentation and whole-site verification

**Files:**
- Modify: `README.md` (new section after «Фон «Занавес»», and «Известные ограничения»)

**Interfaces:**
- Consumes: everything above.
- Produces: README instructions for re-cutting the ornaments.

- [ ] **Step 1: Add the ornaments section to `README.md`** (right after the «Фон «Занавес»» section, before «Публикация»):

```markdown
## Орнаменты с макета главной

Имя «Ада Астарта» с рамкой (`src/assets/ornaments/title.png`) и корона панелей — звезда с завитками (`src/assets/ornaments/crown.webp`) — вырезаны из макета `design/mockups/home.png`. Рамки кнопок, панелей и картинок — SVG в той же папке.

Если появится макет в большем разрешении с той же раскладкой, положите его вместо `design/mockups/home.png` и запустите (нужен Python с Pillow и numpy):

`python design/tools/cut-ornaments.py`

Скрипт печатает размер короны и высоту её линии. Если они отличаются от 381×121 и y=44, поправьте числа `381`, `121` и `44` в правилах `.panel` в `src/styles/ornaments.css` и в `tests/unit/ornaments.test.ts`.
```

In «Известные ограничения» add a bullet:

```markdown
- Имя на первом экране — картинка из макета шириной 1754 px, поэтому на Retina-экранах оно чуть мягче живого текста. Лечится макетом в большем разрешении (см. «Орнаменты с макета главной»).
```

- [ ] **Step 2: Run the full verification**

Make sure nothing listens on port 4400. Then run:
```bash
fnm exec --using=24 npm.cmd run check
fnm exec --using=24 npm.cmd test
fnm exec --using=24 npx.cmd playwright test
BASE_PATH=/ada-test-base/ fnm exec --using=24 npm.cmd run build && fnm exec --using=24 npm.cmd run check:links
```

Expected:
- `check`: 0 errors;
- vitest: all tests pass, now including `ornaments.test.ts`;
- Playwright: 0 failed;
- `check:links`: «no broken links».

- [ ] **Step 3: Verify the ornament URLs respect the base path** (still on the `/ada-test-base/` build):

```bash
node -e "const fs=require('fs');const d='dist/_astro';let bad=[];for(const f of fs.readdirSync(d).filter(f=>f.endsWith('.css'))){for(const m of fs.readFileSync(d+'/'+f,'utf8').matchAll(/url\(\s*['\"]?(\/[^'\")]+)/g)){if(!m[1].startsWith('/ada-test-base/'))bad.push(f+': '+m[1]);}}console.log(bad.length?bad.join('\n'):'all CSS urls under the base');process.exit(bad.length?1:0)"
```
Expected: `all CSS urls under the base`.

Then rebuild without the base so `dist` is not left with the test base: `fnm exec --using=24 npm.cmd run build`.

- [ ] **Step 4: Measure Lighthouse (mobile profile) on the home and book pages**

Serve the normal build: `fnm exec --using=24 npm.cmd run preview -- --host 127.0.0.1 --port 4400`, in the background. Then run each command 3 times:
```bash
fnm exec --using=24 npx.cmd --yes lighthouse@13.9.0 http://127.0.0.1:4400/ --only-categories=performance,accessibility --output=json --output-path=.tmp/lh-home.json --chrome-flags="--headless=new" --quiet
fnm exec --using=24 npx.cmd --yes lighthouse@13.9.0 http://127.0.0.1:4400/books/povelitel-smerti/ --only-categories=performance,accessibility --output=json --output-path=.tmp/lh-book.json --chrome-flags="--headless=new" --quiet
node -e "for (const n of ['home','book']) { const a = require('./.tmp/lh-'+n+'.json'); console.log(n, 'perf', Math.round(a.categories.performance.score*100), 'a11y', Math.round(a.categories.accessibility.score*100), 'LCP', a.audits['largest-contentful-paint'].displayValue); }"
```
Stop the preview server when done.

Expected (take the median of the 3 runs):
- home: LCP under 2.5 s and accessibility 100;
- book page: LCP no worse than the README's 2.8 s.

Put the medians into the README's «Известные ограничения» Lighthouse bullet, replacing the old numbers. Keep its wording about the book page if that still holds.

- [ ] **Step 5: Manual check** (done by the controller; the implementer skips it)

Check at 375, 768 and 1440 px, in the browser pane: home, `/books/povelitel-smerti/`, a character page, `/contacts/`, the 404 page. Then repeat with the animations toggle off.

Compare the first screen with the approved `hero-v2.html`, and the homepage blocks with `sections-v3.html`. Look for:
- crowns sitting on the frame line;
- gaps around the crowns;
- buttons not wrapping;
- frames on covers;
- the intro playing once.

- [ ] **Step 6: Commit**

```bash
git add README.md
git commit -m "docs: re-cutting the mockup ornaments; known limits and Lighthouse numbers"
```
