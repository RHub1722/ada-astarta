# Ada Astarta — homepage redesign from the mockup (design)

Date: 2026-12-19. Status: approved in the visual companion, waiting for written-spec review.
Builds on: `docs/superpowers/specs/2026-12-19-ada-astarta-site-design.md` (everything not named here stays as that spec says).

## Goal

Make the homepage look like the user's mockup `design/mockups/home.png`
(original: `F:\PO\Cosplay\New folder (6)\Ада_Астарта__Хроники_тьмы_и_шёлка.png`, 1754×896),
and carry its button and frame language to the whole site.

## Decisions taken with the user

1. The first screen follows the mockup; the blocks below it (news, books, cosplay teaser, «Где читать») stay, restyled.
2. The name with its filigree frame is a picture cut from the mockup, not live text in a font.
3. The new buttons and frames apply site-wide, not only on the homepage.
4. Buttons: the user's reference crop of the mockup buttons (see «Cartouche button»). A first, simpler cartouche was rejected.
5. Blocks: variant D — A's framed panels (text stays readable above the bright yellow band of the curtain) crowned with the mockup's star filigree instead of a gem; both frame lines break around the filigree with a small gap.
6. The tagline keeps «шпили соборов» (the mockup's «шипы» is the image generator's typo).

Approved prototypes (git-ignored, for reference while building): `.superpowers/brainstorm/4515-1797709552/content/hero-v2.html`, `sections-v3.html`.

## Out of scope

Header, footer, the WebGL curtain, search dialog, lightbox, filter chips, icon buttons, gallery and character grids, shoot cards, the white `LaceDivider` under inner-page titles.

## Assets and tooling

- `design/mockups/home.png` — the mockup, committed as the source of the cut-outs.
- `design/tools/cut-ornaments.py` — re-creates the cut-outs from the mockup; run it again when a higher-resolution mockup arrives. It estimates the velvet behind each column from clean rows above and below the block (the folds are vertical), then removes it by colour-to-alpha, keeping only pixels brighter than the velvet.
  - `src/assets/ornaments/title.png` — the name with roses, stars and pendants, mockup box x 270–1490, y 100–492 → 1220×392 RGBA.
  - `src/assets/ornaments/crown.webp` — the star filigree under the name, trimmed to the star and scrolls with a short stem whose ends fade out over 12 px → 381×121 with alpha; its straight line sits at y = 44.
- `src/assets/ornaments/*.svg` — `btn-frame.svg`, `btn-gem.svg`, `panel-fill.svg`, `panel-lines.svg`, `card-frame.svg`, as in the prototypes. Styles reference them with relative `url()`, so Vite fingerprints them and the GitHub Pages base path keeps working.

## First screen (`src/pages/index.astro`, `.hero`)

Order and text as now: kicker «Хроники тьмы и шёлка», the name, the tagline, two buttons «Книги» and «Telegram-канал».

- **Kicker:** framed by two gold lines. Each line fades in from the outside and ends in an 8 px diamond next to the text, length `clamp(2.5rem, 9vw, 7.5rem)`.
- **Name:**
  - `<h1>` holds a visually hidden «Ада Астарта» and an Astro `<Image>` of `title.png` with `alt=""`, so the heading text stays real and screen readers do not read the name twice. Widths 640 and 1220, WebP, `loading="eager"`, `fetchpriority="high"`.
  - Rendered width is `min(80vw, 1060px)`.
  - Two decorative layers sit inside the `<h1>` with `aria-hidden`. Both are masked by the same image, so light only lands on the gold:
    - *glow* — a radial gradient at `--mx/--my`;
    - *glint* — a diagonal light band.
- **Buttons:**
  - Cartouche buttons with inline SVG icons: an open book, and the Telegram paper plane.
  - On the hero `--btn-h: 4.8rem`, `min-width: min(23rem, 100%)`, font 1.2rem.
  - At 480 px wide and below, `--btn-h: 3.8rem`, font 0.9rem and letter-spacing 0.12em. Neither button may cause horizontal scrolling at 375 px.
- **Layout:** stays a centered grid filling the first screen, with bottom padding that keeps the buttons above the curtain's bright band.

### Motion

- **Intro:** on the home page, first visit of the session, motion allowed — the same rule as today, and `data-intro` keeps its values `playing` / `played` / `skipped`.
  - The title image goes from opacity 0.15 with a light blur and brightening to fully sharp over 1.2 s. It is never below 0.15, so it still counts for LCP.
  - The kicker lines grow from the text outwards, and the tagline and buttons fade up.
  - One glint sweeps across the gold after 0.9 s and lasts 1.6 s.
  - The background's `igniteSequence` stays.
  - The intro stops using SplitText; `scroll.ts` keeps it for inner-page titles.
- **Cursor glow:**
  - Shown only for a fine pointer with motion allowed: gold under the cursor lights up, like the curtain stars.
  - `pointermove` over the hero sets `--mx/--my` on the glow layer, throttled to animation frames.
  - The listeners are removed on `astro:before-swap`, like the other page modules.
  - The glow is hidden for touch, reduced motion and the animations-off toggle.
- **Reduced motion or animations off:** static title, no glint and no glow; the title shows at full opacity at once.
- **No constant animation:** nothing on the hero loops (the user turned looping star twinkle off earlier).

## Cartouche button (`.btn`, site-wide)

- **Frame:** a 9-slice of `btn-frame.svg` (viewBox 120×80) via `border-image: … 0 44 fill / 0 calc(var(--btn-h) * 44 / 80) stretch`.
  - The pointed ends keep their proportions at any width; only the straight middle stretches.
  - The frame is a double gold line in the same shape, with a metallic vertical gradient on the outer line and a spark in each point.
  - The fill is a deep navy gradient.
- **Gems:** `::before` and `::after` hold `btn-gem.svg`, centred on the top and bottom outer lines. Each is a rhombus with drawn-in sides, a spark inside and light along the line, `calc(var(--btn-h) * 1.25)` wide.
- **Text:** cream `#f4ead0`, display font, uppercase, letter-spacing 0.18–0.2em, `white-space: nowrap`.
- **States:**
  - Default size `--btn-h: 3.3rem`, `min-width: 11rem`.
  - Hover: the frame glows (`drop-shadow`) and the gems scale to 1.25.
  - Keyboard focus keeps the visible `:focus-visible` outline.
- **Elements:** works the same on `<a>` and `<button>` (404 page, cosplay call to action).
- **Removed:** the old lace underline on hover (`motion.css` `.btn::after`).

## Crowned panel (`.panel`, site-wide)

- **Fill:** the panel itself carries `panel-fill.svg` as a `border-image` with `fill`. It is a navy shape at opacity 0.84 with drawn-in corners, at 40 px slices.
  - `backdrop-filter` is dropped; that also closes the deferred note about blur cost on panels.
- **Lines:** `::after` carries `panel-lines.svg`, a double gold line with sparks in the corner notches.
  - A CSS mask hides both lines across the top centre, over a span of `crown width + 2 × 20 px`.
- **Crown:** `::before` carries `crown.png`, `--crown-w: clamp(200px, 32vw, 360px)`, in viewport units because percentages in `top` resolve against height.
  - Its straight line sits exactly on the outer frame line.
  - Its two edges carry 9 px diamonds that end the broken frame lines.
- **Spacing:** padding-top 4.4rem clears the scrolls; vertical margin between panels is 4.2rem, so the star above each panel clears the panel before.
- **Headings:** `.panel > h2:first-child` becomes a centred section heading between two gold lines ending in diamonds, the same treatment as the hero kicker at heading size.
- **Behaviour kept:** the filter animation on the characters and gallery pages keeps working; the pseudo-elements never take pointer events.

## Framed pictures

`card-frame.svg` is a double gold line with drawn-in corners and sparks, applied as `border-image: … 40 / 18px` plus 9 px padding. It goes on:

- book covers in `BookCard` and the large cover on the book page — on `.book-cover` itself, so the tilt and the glint keep working and the view-transition morph still matches;
- news pictures in `NewsCard`;
- the cosplay teaser photo on the home page.
  - The frame clips the photo (`overflow: hidden`), and the photo is scaled 1.12 so its ±5 % parallax never shows an empty edge.

Old rounded corners and the gold ring shadow on these pictures are removed.

## «Где читать» and other platform links (`PlatformLinks`, site-wide)

The list becomes a centred, wrapping row of small cartouche buttons with `--btn-h: 3.2rem`. Each button shows the platform label only; the host name is dropped from view.

Links still open in a new tab with `rel="noopener"`.

## Performance and accessibility

- Home page, Lighthouse mobile: LCP stays under 2.5 s (today 1.1 s). The 640 px title should weigh about 40 KB.
- The book page must not get worse: its cover is still the LCP.
- The name stays a real `<h1>` whose text is «Ада Астарта» (visually hidden; the picture has an empty `alt`); every decorative layer is `aria-hidden`.
- Text contrast on the new fills is at least as good as today.
- Known limit: the name is cut from a 1754 px mockup and looks slightly soft on Retina screens. To fix it, put a larger mockup in `design/mockups/` and run the script again.

## Testing

### New e2e checks

- **Hero:**
  - the level-1 heading is named «Ада Астарта» and holds the title picture;
  - the intro still ends in `played`;
  - on desktop, moving the mouse over the name updates the glow position;
  - with reduced motion, the glint and glow layers are not displayed.
- **Buttons:**
  - `.btn` has a non-`none` `border-image-source`;
  - both hero buttons fit inside a 375 px viewport without horizontal scrolling.
- **Panels:** a panel's `::before` (crown) and `::after` (lines) are present; the `::after` has a mask.
- **Platform links:** they render as cartouche buttons and keep `target="_blank"`.

### Existing suites stay green

`check`, vitest, Playwright on desktop and mobile, and `check:links` with a test base path.

### Manual check in the browser

- Home, a book page, a character page, contacts and the 404 page.
- Widths 375, 768 and 1440 px.
- The animations toggle on and off.
