/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
/**
 * VChart themes for the Sodium design system.
 *
 * VChart ships its own `light` / `dark` palettes, which are a different colour
 * language from the poster swatches. Charts therefore sit outside the design
 * system unless we hand them a theme of our own — that is what this module
 * does. It builds a minimal spec (the categorical colour scheme plus the two
 * typefaces) and leaves every other property to VChart's base theme, so the
 * only thing that changes is colour.
 *
 * The spec is deliberately small: an unknown key is ignored by VChart, so a
 * version bump degrades to "charts look like VChart again" rather than to a
 * broken chart.
 */

/** Theme names registered by {@link registerPosterChartThemes}. */
export const POSTER_CHART_THEME = {
  light: 'poster-light',
  dark: 'poster-dark',
} as const

export type PosterChartMode = keyof typeof POSTER_CHART_THEME

/**
 * Categorical order for series. Mirrors `--chart-1..5` in `styles/theme.css`
 * so a chart's first series is the same blue as the rest of the product, and
 * two charts side by side pair the same way.
 */
export const POSTER_CHART_PALETTE = {
  // Five data swatches, then a neutral. A sixth categorical hue would have to
  // be invented (the poster has five), and recycling one of them made two
  // series in the same chart the same colour — a reader cannot decode that,
  // legend or not. So the tail of a long stack is deliberately ink-neutral:
  // colour marks the categories the page is about, grey marks the remainder.
  light: ['#2370e8', '#d873b3', '#a98bf7', '#2ba676', '#ff5a5a', '#b4b0a6'],
  dark: ['#5ea0ff', '#f0a2d6', '#a98bf7', '#22c98a', '#ff5a5a', '#6f6a61'],
} as const

/** Axis and label ink for each stock. Light prints on paper, dark on ink. */
const POSTER_CHART_INK = {
  light: {
    label: '#4a4443',
    line: 'rgba(10, 10, 10, 0.16)',
    grid: 'rgba(10, 10, 10, 0.08)',
  },
  dark: {
    label: 'rgba(243, 172, 240, 0.72)',
    line: 'rgba(243, 172, 240, 0.28)',
    grid: 'rgba(243, 172, 240, 0.14)',
  },
} as const

export const POSTER_CHART_FONT =
  "'Public Sans Variable', 'Public Sans', 'JetBrains Mono Variable', system-ui, sans-serif"

/**
 * Build the VChart theme spec for one stock.
 *
 * Pure, so it can be asserted in a unit test without a canvas.
 */
export function buildPosterChartTheme(mode: PosterChartMode) {
  const ink = POSTER_CHART_INK[mode]
  return {
    // Series colours. `dataScheme` is what VChart actually reads for
    // categorical series; `palette` is kept in sync for components that look
    // the palette up by name.
    colorScheme: {
      default: {
        dataScheme: [...POSTER_CHART_PALETTE[mode]],
        palette: {
          primary: POSTER_CHART_PALETTE[mode][0],
          secondary: POSTER_CHART_PALETTE[mode][1],
          tertiary: POSTER_CHART_PALETTE[mode][2],
          quaternary: POSTER_CHART_PALETTE[mode][3],
          quinary: POSTER_CHART_PALETTE[mode][4],
        },
      },
    },
    // Two faces only, the same pairing as the rest of the product.
    fontFamily: POSTER_CHART_FONT,
    // Ink rules, not shadows: a hairline axis and a barely-there grid.
    axis: {
      label: { style: { fill: ink.label, fontFamily: POSTER_CHART_FONT } },
      domainLine: { style: { stroke: ink.line } },
      grid: { style: { stroke: ink.grid } },
      tick: { style: { stroke: ink.line } },
    },
    crosshair: {
      line: { style: { stroke: ink.line } },
    },
  }
}

/**
 * Overrides to spread into every chart spec.
 *
 * `registerPosterChartThemes` registers on the `@visactor/vchart` module this
 * file imports, while `<VChart>` comes from `@visactor/react-vchart`, which may
 * resolve its own copy of the renderer. When it does, a theme *name* is an
 * unknown string and VChart quietly falls back to its stock palette — orange,
 * blue, cyan, green, yellow — which is a different colour language from the
 * sheet. `color` is data, not a theme lookup, so the poster swatches survive
 * either module layout.
 */
export function posterChartSpecOverrides(mode: PosterChartMode) {
  return {
    color: [...POSTER_CHART_PALETTE[mode]],
  }
}

type ThemeManagerLike = Pick<
  (typeof import('@visactor/vchart'))['ThemeManager'],
  'registerTheme' | 'setCurrentTheme'
>

const registered = new Set<PosterChartMode>()

/**
 * Register (once per mode) the poster themes and make one current.
 *
 * Never throws: if VChart rejects the spec we fall back to its built-in
 * `light` / `dark` so a chart still renders, just off-palette. Returns the
 * theme name the caller should hand to `<VChart spec={{ theme }}>`.
 */
export function registerPosterChartThemes(
  ThemeManager: ThemeManagerLike,
  mode: PosterChartMode
): string {
  const name = POSTER_CHART_THEME[mode]
  try {
    if (!registered.has(mode)) {
      ThemeManager.registerTheme(name, buildPosterChartTheme(mode))
      registered.add(mode)
    }
    ThemeManager.setCurrentTheme(name)
    return name
  } catch {
    registered.delete(mode)
    return mode
  }
}
