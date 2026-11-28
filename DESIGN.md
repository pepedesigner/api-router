# The Sodium design system

> A Swiss / international-poster language for a dense operator console.
> Ground colour, ink rules, two typefaces, zero radius, flat swatches.

This document is the contract. If a change makes the interface less like a
printed sheet and more like a dashboard, it is the wrong change, regardless of
how convenient the component library made it.

---

## 1. Why a poster language

An AI gateway console is a specimen sheet: rows of numbers, channels, quotas,
model names, timestamps. Most admin UIs handle that by minimising everything
into grey cards on grey — which makes dense data harder to read, not easier,
because nothing establishes hierarchy except font weight.

The poster answer is the opposite: commit to one strong ground, let ink rules do
the dividing, and let typography and tabular numerals carry the hierarchy. A page
then has an unmistakable top, middle and bottom, and a column of numbers can be
scanned at a glance.

## 2. The three surfaces

Everything is printed on one of three stocks. Nothing else exists.

| Surface | Colour | Role |
| --- | --- | --- |
| `sodium` | `#F3ACF0` pink | The page ground. The colour you see behind everything. |
| `paper` | `#FFFFFF` white | Panels, plates, cards, tables, inputs, popovers. |
| `ink` | `#0A0A0A` black | The footer, the closing call-to-action, the active nav block, primary buttons. |

```html
<section data-surface="ink">
  <h2>Sodium type on ink</h2>
  <div data-surface="paper">A paper plate nested inside the ink plate</div>
</section>
```

A surface is a **stock change, not a background paint**. `[data-surface]` remaps
the semantic tokens for its whole subtree — `--foreground`, `--card`,
`--muted-foreground`, `--border`, `--primary` — so a component dropped onto ink
becomes legible without a single local override. This is why there are almost no
`dark:` variants in component code.

## 3. Colour

Six flat swatches. No gradients, no tints, no glow, no opacity trickery beyond
the hover wash defined below.

| Token | Value | Used for |
| --- | --- | --- |
| `--sodium` | `#F3ACF0` | Ground |
| `--ink` | `#0A0A0A` | Type, rules, primary blocks |
| `--paper` | `#FFFFFF` | Panels |
| `--poster-blue` | `#2370E8` | Focus outline, link accent, button hover stamp, chart 1 |
| `--poster-pink` | `#D873B3` | Chart 2 |
| `--poster-lavender` | `#A98BF7` | Chart 3 |
| `--poster-green` | `#2BA676` | Chart 4 |
| `--poster-coral` | `#FF5A5A` | Error swatch |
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

`lib/colors.ts` collapses the app's seventeen `SemanticColor` names onto the six
swatches plus `warning`, so an avatar or a legend chip can never invent a hue
that is not on the poster.

**Dark mode is the ink stock, not a tinted grey.** Background becomes `#0A0A0A`
and sodium becomes the "paper" that type and rules are printed in. A theme
preset changes only two things: the ground (`--sodium`) and the stamp
(`--poster-blue`). Presets are ink colours on a different stock — never a
different design.

## 4. Rules, not shadows

There is no elevation anywhere in the product. No `box-shadow`, no blur, no
translucency, no glass. A floating element is a plate with an ink frame.

| Class | Effect |
| --- | --- |
| `.rule-all` | 1px ink border on all sides |
| `.rule-t` / `.rule-b` / `.rule-l` / `.rule-r` | single 1px ink hairline |
| `.rule-strong` | 2px ink border |
| `.rule-t-strong` / `.rule-b-strong` | single 2px ink rule |
| `.poster-plate` | 1px ink border + paper fill (a bare plate, when a card is too heavy) |

Structural convention: **1px separates, 2px frames.** Table headers get 2px
under them; rows get 1px between them; section boundaries get 2px.

Adjacent cells are separated by `gap-px` over a `bg-border` container rather
than by per-cell borders — one rule between two things, never two rules touching.

## 5. Typography

Two faces, no exceptions.

- **Inter Tight** — `--font-display` / `--font-ui-sans`. Structure, headings,
  labels, UI text. Negative tracking that tightens as size grows.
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

`.poster-plate`: 1px ink border, paper fill, zero radius, no shadow. `CardHeader`
carries its own bottom rule so a card reads as a ruled specimen. Footers sit on
a sodium-tinted band.

### Badges

Never pills. A small ruled rectangle: 1px border, 20px tall, 11px type. Status is
never communicated by colour alone — pair a swatch with a label.

### Tables

One implementation only: the `Table` primitive in `components/ui/table.tsx`, which
every list page composes. 2px rule under the header, 1px hairlines between rows,
uppercase 11px header labels, right-aligned tabular numerals, a flat sodium wash
on row hover, and a paper container. No zebra striping, no outer frame — the sheet
supplies it. Pinned columns are paper with a 1px inner rule, never a shadow.

### Inputs

44px minimum height (36px in dense toolbars), 1px ink border, paper fill, no ring.
Focus is a 3px blue outline at 3px offset, on every interactive element in the
product — the same treatment, everywhere, unmistakable on both stocks.

### Tabs

A segmented strip inside a hairline frame; the active segment is a solid ink
block. The `line` variant drops the frame and marks the active segment with a 2px
underline instead, for tabs sitting directly on a section header.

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

### Overlays

Dialogs and popovers are stamped plates: paper fill, 2px ink frame, no shadow, no
zoom animation (fade only).

## 8. Motion

Motion is stepped, never eased — it should read as plate registration, not as a
phone animation.

- Button hover stamp: `transform: scaleX(0 → 1)`, `steps(6)`, 220ms.
- Underline draw: `steps(6)`, 180ms.
- Dialogs fade only; no `zoom-in`, no blur.
- Content reveals are clipped/stepped, once, on first view.

Every one of these is disabled under `prefers-reduced-motion: reduce`. Stillness
is acceptable — a poster does not need to move to be read.

## 9. Where it lives

| Path | Contents |
| --- | --- |
| `src/styles/theme.css` | Primitives, semantic tokens for light and dark, radius pinned to zero, type scale, Tailwind `@theme` bridge |
| `src/styles/index.css` | Surfaces, rules, `.t-*` scale, `.poster-grid`, `.status-square`, `.poster-wipe`, `.poster-figure`, `.poster-plate` |
| `src/styles/theme-presets.css` | Preset axis (ground + stamp), font axis, radius axis, density scale, content width |
| `src/lib/chart-theme.ts` | VChart `poster-light` / `poster-dark` themes |
| `src/lib/colors.ts` | The single mapping from semantic colour names to swatches |
| `src/components/ui/*` | Primitives rebuilt to the language |

### Adding a surface or a rule

Add the class to `index.css` next to the existing ones and use it. Do not inline
a one-off border or shadow in a feature component — if the vocabulary is missing
a word, add the word.

### The one hard rule

`--radius` is `0`. The whole `rounded-*` scale derives from it, so a stray
`rounded-lg` renders square by construction. Never hard-code a pixel radius; if
something genuinely must be round (a spinner), use `rounded-full` explicitly and
justify it.
