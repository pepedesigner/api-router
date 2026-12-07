# The design system

> A Swiss / international-poster language for a dense operator console.
> Two stocks — paper and ink — one accent stamp, two line weights, two
> typefaces, one shared radius.

This document is the contract. If a change makes the interface less like a
printed sheet and more like a dashboard, it is the wrong change, regardless of
how convenient the component library made it.

---

## 1. Why a poster language

An AI gateway console is a specimen sheet: rows of numbers, channels, quotas,
model names, timestamps. Most admin UIs handle that by minimising everything
into grey cards on grey — which makes dense data harder to read, not easier,
because nothing establishes hierarchy except font weight.

The poster answer is the opposite: commit to one strong structure, let rules do
the dividing, and let typography and tabular numerals carry the hierarchy. A
page then has an unmistakable top, middle and bottom, and a column of numbers
can be scanned at a glance.

**The first version of this system printed the page on a saturated pink ground.**
It photographed well and failed in use: a table of forty log rows set on hot
pink is harder to read than the grey dashboard it replaced, every panel had to
be tinted to sit on it, and the result read as a wireframe in a colour wash.
A coloured ground is a poster trick that cannot hold data. The system keeps the
poster's *structure* — the grid, the rules, the type, the flat swatches — and
prints it on paper.

## 2. The stocks

Everything is printed on one of three stocks. Nothing else exists.

| Surface | Colour | Role |
| --- | --- | --- |
| page (paper) | `#FBFAF8` warm white | The ground of every page, marketing and console alike. |
| panel (raised paper) | `#FFFFFF` white | Cards, plates, tables, inputs, popovers — pinned onto the page. |
| ink | `#141312` | Type and rules; the footer, the closing call-to-action, primary buttons. |
| stamp | `#6D28D9` | The one accent. A plate, a focus ring, the current nav item. |

```html
<section data-surface="ink">
  <h2>Paper type on ink</h2>
  <div data-surface="paper">A paper plate nested inside the ink plate</div>
</section>
```

A surface is a **stock change, not a background paint**. `[data-surface]` remaps
the semantic tokens for its whole subtree — `--foreground`, `--card`,
`--muted-foreground`, `--border`, `--primary` — so a component dropped onto ink
becomes legible without a single local override. This is why there are almost no
`dark:` variants in component code.

## 3. Colour

Colour in this product means exactly one of three things:

1. **State** — `--success`, `--warning`, `--destructive`, `--info`.
2. **Data** — the six chart swatches, and nothing outside a chart.
3. **The accent** — the stamp, used where the interface needs a marker.

Everything else is ink, paper or grey. Identity chips (a channel id, a model tag,
a group, a vendor) are neutral by rule: colour there was decoration, and five
decorative hues in one table row is what "ugly" looked like.

| Token | Value | Used for |
| --- | --- | --- |
| `--paper` | `#FBFAF8` | The page ground |
| `--paper-raised` | `#FFFFFF` | Panels |
| `--ink` | `#141312` | Type, rules, primary plates |
| `--stamp` | `#6D28D9` | The accent: focus ring, current nav item, hover stamp, links |
| `--poster-blue` | `#2370E8` | Chart 1 |
| `--poster-pink` | `#D873B3` | Chart 2 |
| `--poster-lavender` | `#A98BF7` | Chart 3 |
| `--poster-green` | `#2BA676` | Chart 4 |
| `--poster-coral` | `#FF5A5A` | Chart 5 / error swatch |
| `--poster-mint` | `#22C98A` | Success swatch |

Semantic colours (`--success`, `--warning`, `--destructive`) are deliberately
*darker* than their swatch counterparts, because they are printed as text on
paper. The swatch tokens are only ever used as fills.

**No Tailwind palette colours.** The product does not use `emerald-600`,
`blue-500` or any other stock Tailwind shade. Status families map to semantic
tokens instead:

| Tailwind family | Token |
| --- | --- |
| `emerald`, `green`, `teal`, `lime` | `success` |
| `amber`, `yellow`, `orange` | `warning` |
| `red`, `rose` | `destructive` |
| `blue`, `sky`, `cyan`, `indigo` | `info` |
| `violet`, `purple`, `fuchsia` | `poster-lavender` |
| `pink` | `poster-pink` |

`lib/colors.ts` returns `grey` for every hashed identity chip, so an avatar,
a tag or a legend can never invent a hue that is not on the sheet. User avatars
are an ink plate with a paper initial — one plate, in every surface, in both
themes.

**Dark mode is the ink stock, not a tinted grey.** Background becomes `#12110F`,
panels `#1A1917`, and paper becomes the type. The accent is lifted by mixing it
towards white so it still reads on ink. A theme preset changes exactly one
thing — the stamp. Presets are one accent colour on the same paper; they are
never a different design.

## 4. Rules, not shadows

There is no elevation anywhere in the product. No `box-shadow`, no blur, no
translucency, no glass. A floating element is a plate with a hairline frame.

Two line weights, and only two:

| Weight | Token | Meaning |
| --- | --- | --- |
| hairline 1px | `--border` (`#E2DDD4`) | separation — rows, inputs, panel edges |
| ink rule 2px | `--rule` (`--ink`) | structure — a table head, a section break |

A full-strength ink line around every box is what makes a UI read as a
wireframe. Ink is spent on structure, the hairline does the repetition.

| Class | Effect |
| --- | --- |
| `.rule-all` | 1px hairline on all sides |
| `.rule-t` / `.rule-b` / `.rule-l` / `.rule-r` | single 1px hairline |
| `.rule-strong` | 2px ink rule, all sides |
| `.rule-t-strong` / `.rule-b-strong` | single 2px ink rule |
| `.poster-plate` | 1px hairline + paper fill (a bare plate, when a card is too heavy) |

Structural convention: **1px separates, 2px frames.** Table headers get 2px
under them; rows get 1px between them; section boundaries get 2px.

Adjacent cells are separated by `gap-px` over a `bg-border` container rather
than by per-cell borders — one rule between two things, never two rules touching.

### On ink stock the rule flips

`--rule` is `var(--ink)` on paper, but on ink stock ink *is* the ground: a rule
that stayed `#6f6a61` sat at 2.4:1 and read as a third, heavier hairline. The 2px
weight is the ink of its own stock, so in dark mode it is mixed from paper —
`color-mix(in srgb, var(--paper) 76%, var(--ink-ground))`. The hairline does not
flip; it is the same quiet line on both stocks.

### Things that are banned, and where they hid

`shadow-*`, `backdrop-blur`, translucent fills (`/95`, `/70`), gradient panel
grounds, and dashed borders on empty states. Two audit passes found the same
mistake in different places: the survivors were the last shadow in the product
(under the playground composer), a rainbow radial gradient behind the Model
Square hero, an overview credit rail tinted `bg-accent` — then, later, the hero
terminal (shadow + `backdrop-blur` + a hard-coded navy that was not the ink
stock) and the scrolled marketing masthead (an 832px blurred island). All gone.

**The overlay scrim is dim, never blur.** `bg-foreground/20` pushes the sheet
back by tinting it with *its own* ink, so paper type stays crisp underneath and
ink stock is washed toward paper — correct inversion, and the scrim reads as a
lighter sheet rather than a grey web-app modal. `supports-backdrop-filter:
backdrop-blur-*` is banned on every overlay: a blurred backdrop destroys the
legibility of the very page the dialog is annotating.

## 5. Typography

Two faces, no exceptions.

- **Public Sans** — `--font-display` / `--font-ui-sans`. Structure, headings,
  labels, UI text. Neutral grotesque, tight tracking at display sizes.
- **JetBrains Mono** — `--font-mono`. Every numeral: quotas, token counts,
  balances, timestamps, IDs. Always tabular (`tnum`, `zero`) so columns align.

| Class | Size | Weight | Tracking |
| --- | --- | --- | --- |
| `.t-micro` | `clamp(.75, …, .8125rem)` | 500 | 0 |
| `.t-overline` | `.8125rem` | 500 | `0.08em`, uppercase |
| `.t-small` | `clamp(.875, …, .9375rem)` | 500 | `-0.005em` |
| `.t-body` | `clamp(1, …, 1.125rem)` | 400 | `-0.005em`, max 64ch |
| `.t-lead` | `clamp(1.25, …, 1.625rem)` | 500 | `-0.02em` |
| `.t-h2` | `clamp(1.625, …, 2.375rem)` | 600 | `-0.02em` |
| `.t-h1` | `clamp(2.25, …, 4rem)` | 600 | `-0.035em` |
| `.poster-figure` | `clamp(1.75, …, 2.75rem)` | 600 | `-0.03em`, mono |
| `.t-mono` / `.tnum` | inherit | — | tabular figures |

Overline labels use the poster's parenthesis convention — `(About)`,
`(Core Features)`, `(Start)` — and always sit in grid columns 1–3, above and to
the left of the heading they introduce.

## 6. The grid

A 12-column grid with a hard gutter, applied as `.poster-grid`.

| Breakpoint | Columns | Gutter | Page margin |
| --- | --- | --- | --- |
| < 768px | 4 | 16px | 24px |
| ≥ 768px | 8 | 16px | 24px |
| ≥ 1024px | 12 | 16px | 24px |

The section pattern is fixed: overline in columns 1–3, heading in columns 5–12.
Left edges must align across a page — nothing is centred except a single-line
statement, and even then only on the ink plate.

Below 640px a set of equal-weight figures collapses to one column instead of
three: a three-up row on a 390px screen truncates every label, and a truncated
label is worse than a taller column. Same rule for the metric strips inside a
panel.

## 7. Components

### Buttons

A right-angled plate. Primary is solid ink; on hover a hard-edged blue stamp
wipes in from the left using `.poster-wipe` (`steps(6)`, 220ms). Outline inverts
to solid ink on hover. No scale, no shadow, no glow. Pressing translates 1px.

### Cards

`.poster-plate`: 1px ink border, paper fill, the shared radius, no shadow. `CardHeader`
carries its own bottom rule so a card reads as a ruled specimen. Footers sit on
a stamp-tinted band.

### Badges

Never pills. A small ruled rectangle: 1px border, 20px tall, 11px type. Status is
never communicated by colour alone — pair a swatch with a label.

### Tables

One implementation only: the `Table` primitive in `components/ui/table.tsx`, which
every list page composes. 2px rule under the header, 1px hairlines between rows,
uppercase 11px header labels, right-aligned tabular numerals, a flat neutral wash
on row hover, and a paper container. No zebra striping, no outer frame — the sheet
supplies it. Pinned columns are paper with a 1px inner rule, never a shadow.

**A header label wraps; it never clips.** "IP Restriction" truncated to
"IP RESTR" is a bug, not a density win — the same rule as the mobile figures in
§6. Column `size` hints are budgeted so a 1440px viewport fits the whole row,
including a pinned actions column: if the sum of sizes exceeds the content
width, the row scrolls sideways and the last column looks broken.

**The budget is a sum, not a wish.** Before adding a column, add up the `size`s
of the ones already there and compare with the content width (≈1160px at 1440
with the sidebar open). The API Keys row is 1138: select 36, name 120, status
76, key 158, quota 110, group 92, models 88, IP restriction 96, time 190,
expires 80, actions 92. Two things follow from that sum, and both are the rule:

- **A numeral never gets its own frame.** A bordered `bg-muted` box around a
  cost or a quote (the usage log cost cell used to) makes every value size
  itself, so no two decimal points share a column. Figures are
  `text-right font-mono tabular-nums` in a fixed track, and nothing else.
- **One figure per cell.** The quota cell printed remaining on the left and used
  on the right inside a two-column grid: two unlabelled numbers in one column,
  sharing no edge. It prints the remaining figure and a 3px bar; the used figure
  lives in the popover the cell already opens.

When a column still does not fit, cut the *content*, not the column count:
labels move to tooltips, chips leave the cell (the group ratio chip is tooltip-
only in tables), and a relative timestamp ("21 days ago") replaces an absolute
one that needs 170px to say "2026-11-08 07:14".

### Inputs

44px minimum height (36px in dense toolbars), 1px ink border, paper fill, no ring.
Focus is a 3px blue outline at 3px offset, on every interactive element in the
product — the same treatment, everywhere, unmistakable on both stocks.

Auth plates are the one place the field height is not negotiable: an empty form
has nothing else to carry the composition, so `auth-layout` sets `[&_input]:h-11`
and every field on sign-in, sign-up, OTP and password reset is 44px. Controls on
the same column share one height — a group combobox that grew to 79px beside
36px inputs was reading as a different control.

Every auth screen opens with the same masthead: one `.t-h2` heading, above a 2px
head rule on the plate. The plate is anchored to a fixed top offset rather than
centred, so the head rule lands on the same line on all of them and moving
between sign-in and sign-up does not jump the form.

### Tabs

A segmented strip inside a hairline frame; the active segment is a solid ink
block. The `line` variant drops the frame and marks the active segment with a 2px
underline instead, for tabs sitting directly on a section header.

### Empty states

An empty panel is one quiet line in a plate that is sized like its siblings —
never a 300px void with one sentence in the middle of it. The loaded list keeps
its height so the grid does not jump when data arrives, but the empty branch
drops it.

Three shapes, and only three:

| Shape | When | Form |
| --- | --- | --- |
| inline line | a list or table with no rows | one `.t-small` line in a `.poster-plate`, actions right-aligned on the same line |
| section plate | a whole panel with nothing in it | `(Overline)` + `.t-h2` + one `.t-body` line at 64ch, anchored to the page margin |
| printed sheet | a whole page with nothing in it (404, 403, About, no-preset) | overline or mono figure, `.t-h1`/`.t-h2`, 2px rule, copy at 64ch |

Centred empty states are not on the list. The About page and both error pages used
to be a centred shadcn template (96px Construction glyph, 112px `404` in Inter
Tight, no nav, no rule); they are now printed sheets whose left edge is the page
margin like every other page.

### Charts

Charts are inside the system, not beside it. VChart ships its own `light` /
`dark` palettes, so `lib/chart-theme.ts` registers `poster-light` and
`poster-dark`: the categorical series order mirrors `--chart-1..5`, axis ink is
a hairline rule rather than a shadow, and labels use the same two typefaces as
everything else. `useChartTheme()` returns the registered theme name and every
`<VChart spec={{ theme }}>` takes it from there — never the string `'light'`.

The spec is deliberately minimal. An unknown key is ignored by VChart, so a
version bump degrades to "charts look like VChart again" rather than to a broken
chart, and `registerPosterChartThemes` falls back to the built-in theme if VChart
rejects the spec.

**The palette is handed over as data.** `@visactor/react-vchart` may resolve its
own copy of the renderer, in which case a theme *name* is an unknown string and
VChart silently paints its stock palette — orange and cyan on a paper sheet. So
every chart spreads `posterChartSpecOverrides(mode)` into its spec, which sets
`color` (a plain array, not a lookup). A chart is on-palette whether or not the
theme registered.

### Overlays

Dialogs and popovers are stamped plates: paper fill, 2px ink frame, no shadow, no
zoom animation (fade only). Popovers, dropdowns and selects carry the same frame
at the hairline weight — they are containing plates, not structure.

Sheets get a 2px edge on the side they open from, never a floating island. A
command palette is a dialog: the search field is a ruled row across the top of the
plate (`border-b`), not a grey field inset inside a white plate, and group
headings are 10px uppercase mono overlines so a heading is not mistaken for
another row. Decorative leading glyphs on palette rows are banned — when every row
has the same arrow, the arrow means nothing and breaks the left alignment with
its own group heading.

## 8. Motion

Motion is stepped, never eased — it should read as plate registration, not as a
phone animation.

- Button hover stamp: `transform: scaleX(0 → 1)`, `steps(6)`, 220ms.
- Underline draw: `steps(6)`, 180ms.
- Dialogs fade only; no `zoom-in`, no blur.
- Content reveals are clipped/stepped, once, on first view.

Every one of these is disabled under `prefers-reduced-motion: reduce`. Stillness
is acceptable — a poster does not need to move to be read.

## 9. The mark

The logo is a printed stamp, not an illustration: a rounded ink tile, an **A**
cut out of it, and the accent in the crossbar.

```
╭─────────────╮   tile      #141312  (ink)
│▓▓░░░░░░░░░░░│   letter    #FBFAF8  (paper, negative space)
│▓▓░░░╭───╮░░░│   crossbar  #6D28D9  (the one accent)
│▓▓░░░╰───╯░░░│
│▓▓░░░░░░░░░░░│
╰─────────────╯
```

| Property | Value |
| --- | --- |
| Grid | 24 × 24 |
| Tile | `rect 24×24`, corner radius `5` |
| Letter | `M12 3.4 19.6 20.2H15.1L13.6 16.6H10.4L8.9 20.2H4.4Z M12 10.4 13.1 14.4H10.9Z`, subtracted (`fill-rule: evenodd`) |
| Crossbar | `rect x=8.9 y=16.4 w=6.2 h=2.4` |
| Tile fill | `currentColor` — inverts on ink surfaces |
| Letter fill | `var(--background)` — the surface shows through the stencil |
| Crossbar fill | `var(--stamp)` — the single accent; every preset reprints it |

**Why a cut-out and not a letterform.** A drawn `A` needs one stroke weight, and
the weight that reads at 160px collapses the counter to a dot at 16px — the glyph
turns into a flag. Cutting the letter out of the tile inverts the problem: the
counter is a hole, so it never fills in, and the tile gives the mark the same
footprint as every other element in the system.

**One asset, three formats.** `web/public/brand/api-router-icon.svg` is the only
editable file; `logo.png` (512), `favicon.ico` (16/32/48) and
`apple-touch-icon.png` (180) are rasterised from it, and `<ApiRouterMark>`
(`src/components/brand/api-router-mark.tsx`) renders the same geometry inline so
the in-app mark follows the theme.

## 10. Where it lives

| Path | Contents |
| --- | --- |
| `src/styles/theme.css` | Primitives, semantic tokens for light and dark, the shared radius scale, type scale, Tailwind `@theme` bridge |
| `src/styles/index.css` | Surfaces, rules, `.t-*` scale, `.poster-grid`, `.status-square`, `.poster-wipe`, `.poster-figure`, `.poster-plate` |
| `src/styles/theme-presets.css` | Preset axis (the accent stamp only), font axis, radius axis, density scale, content width |
| `src/lib/chart-theme.ts` | VChart `poster-light` / `poster-dark` themes |
| `src/lib/colors.ts` | The single mapping from semantic colour names to swatches, and the neutral return for hashed identity chips |
| `src/components/ui/*` | Primitives rebuilt to the language |
| `src/components/brand/api-router-mark.tsx` | The mark as inline SVG, themed via `currentColor` + `var(--stamp)` |
| `public/brand/api-router-icon.svg` | The mark as a file — source for `logo.png`, `favicon.ico`, `apple-touch-icon.png` |

### Adding a surface or a rule

Add the class to `index.css` next to the existing ones and use it. Do not inline
a one-off border or shadow in a feature component — if the vocabulary is missing
a word, add the word.

### The page frame

Every public sheet is set on `.page-frame`: one measure (`--public-max-width`,
1800px) and one gutter, read by both the header and the page body. The mark sits
on the content's own left and right edge, never inset from it — a page that
picks its own `max-w-*` is how the logo ended up centred over a table that ran to
the screen edge. Inner blocks may still set a narrower reading measure (a hero
column, a prose width); that is a measure *inside* the frame, not a second frame.
Console pages are not framed this way: they are clamped by the
`data-theme-content-layout` preset instead (§10).

### The one hard rule

`--radius` is the single source of the corner. The whole `rounded-*` scale
derives from it, so a component that asks for `rounded-md` follows the theme
instead of inventing its own corner. Never hard-code a pixel radius; if
something genuinely must be a circle (a spinner, a status dot), use
`rounded-full` explicitly and justify it.
