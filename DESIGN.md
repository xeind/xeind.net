# Design system

The visual contract for xeind.net. Every rule here is checkable against the code.

**Who wins a disagreement.** Two kinds of rule live here, with opposite
authority:

- **Inventories** — the token values, type sizes, spacing steps, opacity steps
  and z-layers actually present in `global.css` and `src/`. These are
  _descriptive_: the code wins. If the inventory here is stale, update it and
  say so.
- **Behaviors** — never `dark:`, never shadows, corner brackets mean "opens",
  hover ink is tertiary, compositor-only motion. These are _prescriptive_: this
  file wins. Code that violates one is a bug — fix the code, or bring the
  exception here first.

## 0. Who owns what

Change a value in the owning file. Nowhere else. Every other place either reads
it or renders it.

| Thing                                          | Owner                                                                      |
| ---------------------------------------------- | -------------------------------------------------------------------------- |
| Colors, themes, CSS vars                       | `src/styles/global.css` (`@theme` + the two `[data-theme]` blocks)         |
| Shared CSS classes                             | `src/styles/global.css`                                                    |
| Motion timing and springs                      | `src/lib/config/animation.ts`                                              |
| Closed sets (type, spacing, opacity, z, radii) | `scripts/check-design-rules.mjs` constants — the tables here describe them |
| Icon sizes and stroke                          | `src/lib/config/design.ts`                                                 |
| Site metadata, canonical URL                   | `src/lib/config/site.ts`                                                   |
| Content (projects, jobs, …)                    | `src/lib/data/*` typed by `src/lib/types.ts`                               |
| Reusable UI                                    | `src/components/ui/*`                                                      |
| Page shell                                     | `src/layouts/Layout.astro`                                                 |
| The rules                                      | this file, `docs/animation.md`, `docs/content.md`, `docs/building.md`      |

**`/design` owns nothing.** `src/pages/design.astro` is a rendered specimen — a
place to look at the system in all four themes. It repeats token values as
sample text. Changing a swatch there changes the demo and not the system, and a
value there can go stale without breaking anything. When something looks wrong
on `/design`, fix the owner above, then check `/design` reflects it.

---

## 1. The look, in one paragraph

Ink on paper, drawn by a machine. Sharp corners, hairline rules, dashed borders
that firm up when you point at them, corner marks that step outward, a 16px grid
showing through. Nothing glows except the edges, nothing is round, nothing casts
a shadow. Three themes, one shape.

---

## 2. Themes

Four, switched by `data-theme` on `<html>`. The switch happens in an inline
script in `src/layouts/Layout.astro`.

| Theme           | `data-theme`         | Character                         |
| --------------- | -------------------- | --------------------------------- |
| **Kozo**        | _absent_ (`light`)   | Warm paper, ink on mulberry fibre |
| **Manila**      | `dark` (**default**) | Deep night, sodium lamps          |
| **Nightingale** | `nightingale`        | The author's Neovim colorscheme   |
| **Blueprint**   | `blueprint`          | Cyanotype sheet, white lines      |

Blueprint is ported from the marketing site's blueprint mode — same cobalt
paper, same white drafting ink — so the two sites read as one sheet.

Kozo is the fallback in CSS (declared in `@theme`), but Manila is what an
unknown visitor sees — the script picks `dark` when nothing is stored.

**Rule: every visual change must hold in all four themes.** Kozo is the one
that breaks. It is light-on-light (`#F8F6F2` card on a `#F0EBE2` page), so any
effect that removes contrast makes the element vanish there while looking fine
in the two dark themes. `--surface-hover-fill` exists for exactly this reason —
read its comment in `global.css` before you add a hover fill.

---

## 3. Color

### Never write a color

No hex, no `rgb()`, no `hsl()` in a component. The theme definitions and the
logo ladder in `global.css` are the source; everything else reads from them.

Three narrow exceptions, all of them geometry rather than color:

- **Alpha ramps in a CSS mask.** `mask-image: linear-gradient(to right, transparent, rgba(0,0,0,0.6), …)`
  describes where a layer is visible, not what color it is. The black is
  meaningless — only the alpha does work. Current sites: `CtaButton.astro`,
  `SectionDivider.tsx`, `CalloutLink.tsx`, `HeroSection.tsx`.
- **`fill="white"` / `fill="black"` inside an SVG `<mask>`.** Same reason.
- **Favicons and OG images**, which render outside the document.

Use the token utilities: `bg-card`, `text-foreground`, `border-accent`,
`text-tertiary`, `bg-muted`. For a blend, use `color-mix(in srgb, var(--color-accent) 20%, transparent)`
or Tailwind's slash opacity (`border-accent/30`).

### The tokens

Each theme defines the same set. Add a token to one theme and you must add it to
all four, or that theme falls back to Kozo's value and looks wrong.

| Token                     | Role                                          |
| ------------------------- | --------------------------------------------- |
| `background`              | Page behind everything                        |
| `muted`                   | Paper backdrop (`.paper-background`, body)    |
| `card`                    | Every raised surface — panels, tiles, buttons |
| `foreground`              | Body text                                     |
| `border`                  | Plain outlines                                |
| `accent` / `accent-hover` | Ink for marks, rules, borders, resting links  |
| `primary` / `secondary`   | Same ink at other weights                     |
| `tertiary`                | **Hover ink.** See below                      |
| `info` / `warning`        | Reserved. Barely used — don't reach for them  |
| `destructive` / `success` | Reserved                                      |

### Hover ink is `tertiary`

`hover:text-tertiary` is the house hover — it is what nearly every interactive
element uses (`grep -r 'hover:text-' src` to see the current spread).
Never `hover:text-accent`, never `hover:text-primary`, never a new color.

Two ratified exceptions dim instead of brighten — a de-emphasis hover on labels
that yield to the element around them: `hover:text-foreground/60` in
`ProjectGrid.tsx` and `GridIterations.tsx`. Don't add a third without a reason
of the same shape.

`hover:bg-muted` is the quiet fill hover for standalone buttons (Footer's theme
cycler, the 404 back-link, /design's theme button). `group-hover:bg-tertiary` is
the corner-bracket recolor — 40 uses, all inside bracket markup; it is part of
the bracket pattern, not a general-purpose hover.

The same idea drives the shortcut badge: `--badge-ink` at rest,
`--badge-hover-ink` on hover, both defined per theme. Read their comments in
`global.css` — Manila's accent-hover sits at the ceiling and had nowhere
brighter to travel, which is why the badge uses its own variables and not the
generic ones.

### Text selection

`::selection` tints each selected line with 18% of the accent and leaves the
text its own colour. Kozo's accent is its near-black ink, which turned that
tint into a flat grey, so Kozo mixes 60% of `--color-border`, the sand of its
hairlines, instead. The footer is filled with the accent, so
`footer ::selection` mixes 25% of `currentColor` in every theme.

`public/selection-dimensions.js` also outlines the whole selection. The selected
text's rects merge into one band per visual line: rects that overlap vertically
by more than half the shorter one share a line, so inline code stays in its
line's band. Each band reaches down to the next line's top, and the outline is
their contour, drawn as one closed path with mitred joins — a rectangle for one
line, a stepped shape for more. Width and height rules measure its bounding box.

While either rule shows, the outer corners carry `CornerDiamond`'s mark: a 1px
turned square filled with the surface, its side the corner's shorter arm / 4,
up to 8px. A corner under 3px, or one whose neighbour sits closer than two
sides, takes none. Inner corners never do.

The side rails carry no ruler. imdaryl.com marks a selection on both rails,
but there the box has no labels; here the box already shows its height, so
rail rulers printed it three times.

Only selected text gets a redline. Hover and keyboard-focus redlines on links
and controls shipped and were removed by design call; don't bring them back
without a new one.

The overlay sits in the document: a 1px absolute svg at the origin, drawing in
page coordinates, so it scrolls with the text on the compositor. A selection
inside a fixed ancestor (the footer) pins it to the viewport
(`data-anchor="viewport"`). The script hides it through `svg.style`, never the
`display` attribute: Tailwind's preflight `svg { display: block }` beats a
presentation attribute, and left a ghost label on screen.

Its ink is the accent, or in the footer the selected text's colour. The labels
carry a 3px halo in the first opaque background behind the selected text (the
accent in the footer), so a number over words stays readable. Each theme rules
the outline through five variables in `global.css`, read per new outline and on
a theme change:

| Variable                       | Kozo, Blueprint | Manila, Nightingale | Meaning                                                            |
| ------------------------------ | --------------- | ------------------- | ------------------------------------------------------------------ |
| `--selection-stroke-wobble`    | 0               | 0                   | Most a line strays from straight, px. 0 snaps                      |
| `--selection-stroke-passes`    | 1               | 1                   | 2 adds a faint second stroke                                       |
| `--selection-stroke-opacity`   | 1               | 1                   | The outline stroke's opacity at rest                               |
| `--selection-stroke-overshoot` | 1.5             | 0                   | Stubs continuing both edges past each outer corner, px. 0 for none |
| `--selection-stroke-weight`    | 1               | 1                   | The outline stroke's width, px                                     |

A straight pen with overshot corners on Kozo and Blueprint, clean hairlines on
the two dark themes. Blueprint once had a pencil (a 0.45px wobble and a
doubled 80% stroke); beside the ruled hairlines and corner diamonds it read as
wonky, so it takes Kozo's pen from `:root`. The script still draws wobble and
a second pass for any theme that sets them, and falls back to the clean style.
The comments beside the variables record what was tried on Kozo and rejected.

### Opacity ladder

Slash opacities step through a fixed set. Adding a step is a design decision:
extend the owner (`scripts/check-design-rules.mjs`) and this table together.

`8 · 10 · 15 · 20 · 25 · 30 · 35 · 40 · 45 · 50 · 55 · 60 · 70 · 80 · 85 · 90`

The load-bearing steps and their jobs:

| Value | Where                                                                             |
| ----- | --------------------------------------------------------------------------------- |
| `/8`  | Badge fill                                                                        |
| `/10` | Very subtle wash (`bg-tertiary/10` hover fills)                                   |
| `/15` | Code block borders                                                                |
| `/20` | Inner structure: Panel edges, dividers, section hairlines                         |
| `/30` | The page's outer frame, card and interactive borders, focus rings (the workhorse) |
| `/40` | Emphasis borders, quiet meta text                                                 |
| `/50` | Active state, secondary text (`text-foreground/50`, 49 uses)                      |
| `/60` | Secondary ink and brightened hover borders (41 uses)                              |
| `/80` | Body text at reduced emphasis (`text-foreground/80`)                              |

The steps between (`25 35 45 55 70 85 90`) are rarer — mostly optical tuning in
`PrecisionMarks`, `PullQuoteCard` and text shades. Legal, but reach for a
load-bearing step first.

### SVG and icon color

An SVG must follow the theme like everything else. There are five ways to make
that happen, and which one you use depends on how the SVG reaches the page.
Pick from this table — do not invent a sixth.

| What you're drawing                   | Mechanism                                                       |
| ------------------------------------- | --------------------------------------------------------------- |
| Interface icon, inline in a component | `fill="currentColor"` / `stroke="currentColor"`                 |
| Reusable glyph living in `public/`    | `<InlineIcon src="/github.svg" />` — CSS mask over `bg-current` |
| Brand mark inline, needing depth      | `fill="var(--logo-ink-NN)"` from the tone ladder                |
| Mark needing two hues                 | Gradient whose stops are theme variables                        |
| Project logo loaded as `<img>`        | Three baked files, one per theme, swapped at runtime            |

**1. `currentColor` is the default.** An inline icon should not name a color at
all. It inherits from the text around it, so `text-foreground/80` on the parent
colors the glyph, and `hover:text-tertiary` moves it with everything else for
free. This is how the social icons, the arrow marks and the copy-confirm
checkmark work. Never set a fill on an icon that could inherit one.

**2. Masked glyphs ignore their own fill.** SVGs in `public/` reach the page
through `InlineIcon`, which paints a `bg-current` box and punches the shape out
of it with `mask-image`. Only the alpha channel matters, so `fill="black"`
inside `github.svg`, `linkedin.svg` and `map-pin.svg` is not a violation — it is
the mask's silhouette, and changing it to a token would do nothing.

**3. A project mark's depth comes from the tone ladder, not from opacity.** This
applies to marks that exist in **both** an inline and a file-based form — the
project logos. A mark that lives only inline (the XD logo in `design.astro` and
`XeinLogoServer`) may use `opacity` freely, because there is no baked twin for
it to disagree with.

Where the ladder does apply, use the four solid tones:

```
--logo-ink-100  --logo-ink-75  --logo-ink-55  --logo-ink-35
--logo-accent-100  --logo-accent-35
```

Each is the theme's ink already composited over the tile background, so a tile
at `55` and a file-based logo at `55` land on the identical pixel. Reaching for
`opacity: 0.55` instead breaks that agreement — an `<img>`-loaded SVG cannot
read these variables and has to bake the same hex, so the two halves of the
system would disagree. `ProjectLogo`'s ATAX grid is the reference: 25 tiles,
each naming a tone.

**4. Gradient stops are variables, not colors.** The Astro mark in `Footer.astro`
runs `--color-secondary` → `--color-tertiary`:

```html
<stop stop-color="var(--color-secondary)"></stop>
<stop offset="1" stop-color="var(--color-tertiary)"></stop>
```

Secondary into tertiary is the house gradient — it moves with every theme and
lands on the same hover ink the rest of the site uses. A gradient with literal
stops is frozen in one theme and will be wrong in the other two.

**5. `<img>`-loaded logos need one file per theme.** An `<img>` has its own
document and cannot see your CSS variables, so those logos ship as
`*-light.svg`, `*-dark.svg`, `*-nightingale.svg` and `*-blueprint.svg` with the
ladder's hexes
baked in, swapped by `PROJECT_LOGO_URLS` and an inline script on theme change.
**Both halves must agree:** retuning means editing `src/assets/projects/*.svg`
_and_ the matching variables in `global.css`. Read the comment above
`--logo-ink-100` first — the Nightingale block explains why the documented
palette hexes are used instead of what the `hsl()` tokens compute.

#### The only two places a literal color may appear in an SVG

- **Inside a `<mask>`.** `fill="white"` and `fill="black"` there are alpha, not
  color — see the Pioneer sparkle cutout in `ProjectLogo.tsx`.
- **Favicons and app icons.** `public/icon.svg` carries `#808080` because it is
  rasterized by `scripts/generate-icons.mjs` into PNGs that render in browser
  chrome, outside the document. Nothing there can read a variable.

Anywhere else, a hex in an SVG is a bug.

---

## 4. Typography

### Families

| Utility      | Face           | Use for                                  |
| ------------ | -------------- | ---------------------------------------- |
| `font-serif` | Georgia        | Headings, prose, project titles, labels  |
| `font-sans`  | Inter          | Body copy, UI text (set on `<body>`)     |
| `font-mono`  | JetBrains Mono | Metadata, badges, section eyebrows, code |

Georgia is a decision, not a fallback: the owner compared it against the
shipped Latin Modern Roman (regular and with bold headings) and chose
Georgia's weight. The LMR files stay declared; the stack order on
`--font-serif` in `global.css` is the whole switch.

Section headings are lowercase-eyebrow style: `text-accent font-mono text-xs tracking-wide`,
in caps, e.g. `TYPOGRAPHY`. Follow that for any new section label.

### Variable names are Tailwind v4 namespaces — keep them exact

The `@theme` block declares `--font-serif/sans/mono`, `--text-*` and
`--leading-*`. Those exact prefixes are what Tailwind v4 builds the `font-*`,
`text-*` and `leading-*` utilities from. Rename one (say, to
`--font-family-serif`) and the utility silently falls back to Tailwind's
defaults — the site once shipped months of Georgia headings this way. If a
declared font doesn't render, check these names before anything else.

### Scale

Three voices, each owning its few sizes — that is the differentiation system.
Family says what kind of thing you're reading; size says its rank within the
voice.

**Serif — the reading voice.** One body size plus a heading ladder:

| Size        | px  | Job                                                           |
| ----------- | --- | ------------------------------------------------------------- |
| `text-base` | 16  | ALL reading text: prose, modal bullets, excerpts, card titles |
| `text-lg`   | 18  | h2 inside prose                                               |
| `text-xl`   | 20  | h1, the modal title                                           |
| `text-2xl`  | 24  | Section headings                                              |

Serif `text-sm` survives only as apparatus and labels — MDX tables, footnote
references, button/band labels (CTA, hero actions, callout). If it reads as a
paragraph, it is `text-base`; don't reintroduce a 14px reading tier.

**Sans — the UI voice.** `text-sm` almost everywhere (it is the `<body>`
default), `text-xs` for small controls.

**Mono — the meta voice.** `text-xs` and the micro sizes below; eyebrows,
badges, timestamps, plate tags. Mono never carries prose.

Below 12px the site uses three ratified micro sizes — labels on plates, tile
captions, specimen annotations:

| Size               | px  | Job                                      |
| ------------------ | --- | ---------------------------------------- |
| `text-[0.625rem]`  | 10  | Plate captions, specimen annotations     |
| `text-[0.6875rem]` | 11  | Badges, card meta — the standard micro   |
| `text-[0.8125rem]` | 13  | Between-size for dense prose (PullQuote) |

That is the whole legal set for new work. Two display outliers are ratified in
place and go no further: `text-6xl` on the 404 numeral (`404.astro`) and on
PullQuoteCard's quote glyph. `src/components/blog/` additionally carries a
handful of grandfathered one-off sizes (`0.64rem`–`0.72rem`, `2rem`, em-based) —
legal there, not precedent anywhere else.

### Weight

Three weights: regular (default — Georgia carries enough weight that headings
need no bolding), `font-medium` (inline emphasis on sans/mono — company
names, strong prose), `font-bold` (display only: the 404 numeral, a demo h1).
There is no `font-semibold` and no `font-light` — don't introduce them.
`font-synthesis: none` is set, so never rely on faked weights.

### Code blocks

Shiki with the `css-variables` theme — token colors are CSS variables
(`--astro-code-*`), defined per theme in `global.css`, so code recolors with
`data-theme` like everything else. The whole treatment is owned there:

- `pre.astro-code` — `bg-muted`, dashed `accent/15` border, mono at
  `0.8125rem`, line numbers via CSS counters, language label from
  `data-language`.
- Inline `code` — same dashed border language, `accent/20`, `0.8125em`.
- The copy button is injected by `public/codeblock-copy.js` — vanilla, no
  hydration, plain CSS classes.

Rules: **never add a syntax-highlighting theme or library** — new languages
need nothing, Shiki handles them and the variables color them. New token
colors are a theme decision: edit the four `--astro-code-*` blocks in
`global.css` together, same as any token. Don't style code blocks per-page.

### Text opacity

Text de-emphasis steps down the opacity ladder above. The working steps:
`/80` body at reduced emphasis · `/60` secondary (the workhorse) · `/50`
tertiary · `/40` quiet meta. Rarer steps exist (see the ladder); prefer these
four.

---

## 5. Shape

### Sharp corners

The repo contains two radius values, both optical corrections rather than
styling: `rounded-[1px]` (10 uses — corner diamonds, tiny rotated squares in
`Layout.astro`, `MDXComponents`, the blog index) and one `rounded-[2px]` (the
`<mark>` highlight in PullQuoteCard). Nothing else.

**Never use `rounded-sm`, `rounded-md`, `rounded-lg`, `rounded-full`.** Not on
buttons, not on cards, not on avatars, not on images.

### No shadows

`--text-shadow-subtle`, `--text-shadow-strong`, `--text-shadow-on-image` are all
set to `none` on purpose, to keep paint cost off the LCP element. Never add
`shadow-*`, `drop-shadow-*`, or a `box-shadow`. Depth here comes from hairlines
and corner marks, not blur.

### Borders

The signature. `1px dashed`, drawn in accent ink, going **solid** on hover.

```
border border-dashed border-accent/30   →   hover:border-solid
```

The default hover changes the _style_, not the ink: `dashed → solid` at
unchanged opacity. Fading a border in (opacity 0 → visible) is never right —
the border is a drafting mark that firms up under the cursor, not one that
appears.

Two ratified variants brighten as well as solidify:

- **The CalloutLink pattern** — `/30 → group-hover:/60`. The full-width band
  activates as one piece, so its border brightens with it. Also used by the
  modal's list rows.
- **The button pattern** — `hover:border-accent/50` on standalone buttons
  (the theme picker's trigger, 404 back-link), and
  `hover:border-tertiary/50` on the modal close button, where the border joins
  the icon's tertiary hover.

Do not invent a third brightening pattern; reuse one of these.

Where each weight goes at rest: `/15` code blocks, `/20` structure and
dividers, `/30` cards and interactive elements, `/40` emphasis.

### Corner marks mean "this opens"

Two related marks, and they carry meaning:

- **Corner diamonds** (`CornerDiamond`, the only source of `.edge-glow-node`) —
  8px rotated squares pinned to a surface's corners. They mark a structural
  edge. `Panel` places them automatically; nothing hand-rolls one.
- **Corner brackets** — L-shaped 1px rules at each corner that step outward and
  recolor to `tertiary` on hover (`.ca-tl`/`.ca-tr`/`.ca-bl`/`.ca-br` in
  `global.css`, or hand-built like in `CtaButton.astro`).

**Rule: corner brackets only go on things that open the centre modal.** A card
that is not clickable gets the dashed border and nothing else. This is how a
reader tells, at a glance, what will respond.

### The 8/16 grid

`--grid-cell-size: 1rem` — 16px at the default font size — and the half-cell
is 8. Structural spacing — panel edges, dividers, section padding, band
heights — lands on 16 (`--footer-height: 128px` is 8 cells). Everything that
flows steps in 8s: line-heights, small paddings, prose margins.

The cell is rem because every box it measures is: a reader who sets a 17px
font grows the panels by 17/16, and a px cell would stay behind. So a
structural size is a Tailwind step or a rem value, never a px literal.

Write the Tailwind class. There is no spacing config module, and that is
deliberate: an alias like `GAP_SPACING.xs = "gap-2"` renames a value without
constraining anything — it never stopped anyone writing `gap-7`. The constraint
is `scripts/check-design-rules.mjs`, run by `npm run check:design`.

**The ladder.** Tailwind steps 4px, so a legal step is an even one — `p-2` (8)
`p-4` (16) `p-6` (24) `p-8` (32) `p-12` (48) `p-16` (64). Two values sit off it
on purpose:

| Write      | When                                                                                                                              |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `-1` (4px) | Between inline things that would otherwise touch — an icon and its label, a chip and its key. The quarter step, and the only one. |
| `-px`      | A hairline. `-mt-px` absorbs a 1px rule that would push the box off the half-cell.                                                |

Everything else fails the checker: `-0.5` `-1.5` `-3` `-5` `-7`, and `space-x-*`
at any value — the stack is vertical. An arbitrary value passes at a half-cell
or one pixel either side of one (`pb-[7px]` is 8 absorbing a rule); `calc()` and
`var()` carry their own reasoning and are read by eye. Responsive prefixes are
fine (`sm:gap-4`, `md:gap-8`).

**When an odd child forces it, the box lands on the grid and the padding absorbs
the difference.** A 10px icon in `p-1.5` inside a hairline border is a 24px
control — right, even though 6 is not a half-cell. That earns an allowlist line
with the arithmetic in the reason, not a rounder number.

Specimens are exempt — `src/components/design/` and `src/components/lab/` only. A
figure demonstrating a 6px step has to be able to write one. The pages that host
them are not exempt; page layout answers to the grid like any other.

Exception: MDX components use `mb-*`/`mt-*` directly, because MDX renders
siblings into `<article>` with no shared flex parent. Standard paragraph margin
there is `mb-6` (24px).

`.bg-grid-pattern` draws a 16px tile texture inside cards, anchored to the card's
own frame rather than the page; the divider grid draws a 4px quarter-cell
texture.

To see the grid, add `?grid` to any dev URL. `Layout.astro` renders the tag only
under `import.meta.env.DEV`, so no production page loads it;
`public/grid-ruler.js` is not cache-busted, so hard-reload after editing it.

The settled decisions are in `docs/prd-grid-alignment.md`, and the per-element
ledger — including which hairline is absorbed where — is
`docs/grid-inventory.md`.

### Pencil marks, a /design trial

Each mark in `design/PrecisionMarks.tsx` renders twice. `.mark-ruled` is the
plain hairline copy; `.mark-freehand` is inline SVG whose waver is computed at
build time. Two rules in `global.css` show one copy per theme: freehand under
Blueprint, ruled everywhere else. A theme switch needs no reload.

`src/lib/freehand.ts` is the one source of that waver. `PrecisionMarks` and the
blog's margin-note leaders (`blog/MarginNote.astro`) both import it. The waver
is 2D value noise in two octaves — a 16px cell at weight 1 and an 8px
cell at weight ½, normalised — with a separate seed per axis and one seed per
mark, sampled every 4px. It bends a line up to ±1.25px, about once per 16px.
Lines in one mark share a field, so lines that meet still meet.

An SVG filter did this first. WebKit re-ran it on every scroll repaint, taking
the p95 frame from 41ms to 100ms, and displaced half as far as Chromium. The
static paths cost nothing to paint and match across engines, for +3.2KB gzip on
/design. The filter's wear grain, which thinned lines in patches, was dropped.
The freehand copies are drawn at their 1280px widths, so on a narrow sheet the
joins at right-anchored ends can drift by up to 1.25px.

**Decorative marks only — never a rail, a Panel rule or the gutter ruling.** The
freehand waver moves ink off the pixel, which the grid forbids for structure.
Today only the precision-mark specimens on /design and the margin-note leaders
use it.

---

## 6. Page architecture

Every page is the same sandwich, and `Layout.astro` builds the bread:

```
.paper-background            muted backdrop, full viewport
  .mx-auto.max-w-5xl
    main.edge-glow-shell     card surface, left/right rails, full-bleed
                             top/bottom hairlines, 4 corner diamonds
                             — the outer frame, all at accent/30
      <slot />               ← your page
  <Footer />                 fixed at -z-10, revealed by main's bottom margin
```

Inside the slot, a page is an alternating stack — nothing else:

```astro
<div class="flex flex-col">
  <Panel edges="bottom" ornaments="bottom">…</Panel>
  <SectionDivider variant="grid" />
  <Panel>…</Panel>
  <SectionDivider variant="grid" />
  <Panel edges="top" ornaments="top">…</Panel>
</div>
```

The first and last Panel yield the edge they share with `main`. `main` already
paints that hairline and those two corner diamonds, and a Panel drawing its own
on the same pixel row composites two `accent/30` lines — one edge comes out
darker than the rails beside it. Panels in the middle keep the default
`edges="both"`. Rails, Panel rules and corner diamonds are all `accent/30`:
the frame is one ink, at rest and under the cursor.

### Which pixel a hairline gets

A boundary is a line with no width; a stroke is one pixel wide and has to fall
on one side of it. On this site it always falls on the same side: **the pixel
after the boundary.** A box that starts on a grid line draws its top rule at
`top: 0`, and a box that ends on one draws its bottom rule at `bottom: -1px`,
outside itself — `top: 0` and `bottom: 0` would put the two rules 1px apart on
what is meant to be the same line, and the trailing one would read as sitting
high against the drawn grid. The same holds across: the frame's left rail is the
sheet's first column, its right rail the column just outside the last. That is
why `main` has no `border-x` (a real border draws inside the box, which would
pull the right rail one pixel in and leave the content box 1022px instead of the
64 cells it is supposed to be), and why `CornerDiamond` offsets its trailing
corners a pixel further than its leading ones: the diamond centres on the
stroke, wherever the stroke is.

Those offsets only work if the box edge is a whole pixel, and an auto margin
does not guarantee one — it halves the leftover width, so any odd available
width (a 15px scrollbar on a 1440 window will do it) puts the sheet's edges on
`x.5`. The browser still paints the rails crisp, because it snaps a painted edge
to a whole CSS pixel. It does not snap a rotated child, so every corner diamond
antialiased half a pixel left of the rail it marks. The sheet therefore centres
with `.sheet-centered`, which rounds its start margin the way the paint rounds.
**Never put `mx-auto` back on the sheet wrapper**, and keep any new full-width
line phased the same way the gutter grid is, with `round(50%, 1px)`.

`Panel` owns section padding, the card surface, the full-bleed hairlines and the
corner diamonds. **Never hand-roll a section wrapper.** If a section needs
different edges, use `edges` and `ornaments`.

Every section takes the same padding — 64px in, 32px down at the 1024 cap, so
the content column is 896, or 56 cells, on every page. The `padding` prop still
carries `sm` and `lg`, but neither has a caller and neither should get one: a
header that indents further than the headings under it reads as a misalignment,
not as emphasis. That is what the prop was doing before.

Exceptions to the stack rule, all deliberate:

- **`404.astro`** is fully hand-rolled — a centred error state, not a section
  page. Don't "fix" it into a Panel stack, and don't cite it as precedent.
- **`badges.astro`** is a demo page: one Panel wrapping bare `<section>`s.
- **The non-HTML endpoints** (`*.md.ts`, `llms*.txt.ts`, `rss.xml.ts`) emit
  text, not markup — the rule doesn't apply.

The footer is revealed by scroll: `main` carries `mb-(--footer-height)` and the
footer sits behind at `-z-10`. Don't change that without reading `Footer.astro`.

### z-index ladder

| Layer     | Contents                                                                                                                                                                                                                                                                     |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `-10`     | Footer, behind the page                                                                                                                                                                                                                                                      |
| `0`       | Written explicitly (`z-0`, 15 uses) to pin backgrounds under content in a new stacking context                                                                                                                                                                               |
| `10`      | Content inside a Panel, edge-glow strips                                                                                                                                                                                                                                     |
| `20`      | Corner diamonds and brackets                                                                                                                                                                                                                                                 |
| `30`      | Modal close button                                                                                                                                                                                                                                                           |
| `40`      | Modal backdrop (`bg-black/30`)                                                                                                                                                                                                                                               |
| `50`      | Modal content                                                                                                                                                                                                                                                                |
| `2`       | Lightbox nav/counter, plain CSS inside the 9998/9999 layers                                                                                                                                                                                                                  |
| 9998/9999 | Blog image lightbox (`global.css`), the link-hint tooltip (`hero-interactions.js`) and the selection overlay (`.selection-dimensions`, on 9998) — cursor-transients that must clear the modal portal, which mounts later in `<body>` and out-paints anything at its own z-50 |

Stay on this ladder. A new value means a new layer, and there is no room for one.

The theme menu (`ui/ThemeSelector.astro`) is the one thing that sits above all
of it and takes no rung. It opens with the `popover` attribute, which puts it in
the browser's top layer — the only way out of the footer's `-z-10` stacking
context, and the reason the picker did not cost the ladder a value. Anything
else that must clear the whole page should open the same way.

### Edge glow

One lamp lights the side rails, the divider strips and the corner diamonds, all
with the same reach and curve. Driven by `public/edge-glow.js`, which reads
`--edge-glow-radius` at init; `--edge-glow-stops` samples the identical
smoothstep so paint and script cannot drift.

To make something participate, give it the right class — don't write a new glow:

| Class                                              | What it lights          |
| -------------------------------------------------- | ----------------------- |
| `.edge-glow-shell` + `.edge-glow-shell-vertical`   | Left/right rails        |
| `.edge-glow-shell` + `.edge-glow-shell-horizontal` | A divider band          |
| `.edge-glow-layer`                                 | The wash inside a shell |
| `.edge-glow-line`                                  | A 1px full-bleed strip  |
| `.edge-glow-node`                                  | A corner diamond        |

The `-1px` insets and `±9999px` bleeds in these rules are load-bearing. The
comments in `global.css` explain each one. Read before adjusting.

---

## 7. Reference: what not to do

Everything here has a reason above.

| Never                                         | Instead                                                    |
| --------------------------------------------- | ---------------------------------------------------------- |
| A hex, `rgb()` or `hsl()` in a component      | A token utility or `color-mix()`                           |
| `rounded-md` / `rounded-lg` / `rounded-full`  | Sharp corners (`[1px]`/`[2px]` optical only)               |
| `shadow-*`, `drop-shadow-*`, `box-shadow`     | Hairlines and corner marks                                 |
| `dark:` variants                              | Tokens — they already flip                                 |
| `hover:text-accent` or a new hover color      | `hover:text-tertiary`                                      |
| A new border-hover brightening pattern        | One of the two ratified variants in §5                     |
| Corner brackets on a non-clickable card       | Dashed border only                                         |
| A hand-rolled section wrapper                 | `Panel` + `SectionDivider` (404/badges are the exceptions) |
| A new arbitrary `text-[…]` size               | The scale + three micro sizes in §4                        |
| A new z-index value                           | The ladder above                                           |
| `transition-all` with a duration you invented | `CSS_TRANSITIONS` from `@/lib/config/animation`            |
| Editing `tailwind.config.ts`                  | `@theme` in `global.css` — see below                       |

### `dark:` does not do what it looks like

Themes switch on `data-theme`. Tailwind v4's `dark:` compiles to
`@media (prefers-color-scheme: dark)`, which tracks the operating system and
ignores the theme the reader picked. A `dark:` class therefore fires in Kozo on
a dark-mode Mac. Never use it — per-theme values belong in `global.css` as
variables.

### Files that are not authoritative

- **`tailwind.config.ts`** — dead. Tailwind v4 reads `@theme` in
  `src/styles/global.css`, and nothing loads this file (no `@config` directive).
  Its content globs point at `./app`, `./pages`, `./components`, which do not
  exist, and its `darkMode: "class"` contradicts the real `data-theme` switch.
  Do not edit it and do not learn from it.
- **`.github/*.md`** — historical notes, each carrying a banner saying so.
  Where any of them conflicts with `DESIGN.md` or `docs/`, those win.

---

## 8. Taste

Design corrections the owner made, kept as strict rules so the next session
does not repeat the mistake. Agents append here at the end of a session in
which the owner corrected a design choice (ui-craft's learn-taste loop), after
the owner approves the wording. When a rule can be checked by
`scripts/check-design-rules.mjs` or `@shadcn/lint`, the check goes there and
the rule here points to it.

Each rule: the rule, **Why**, **Evidence** (the owner's words or edit), and
one wrong and one right example.

_No rules yet._
