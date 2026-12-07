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
 * Theme customization constants and types.
 *
 * Lives in `lib/` (not `context/`) so it can be imported alongside the
 * provider without breaking React Fast Refresh boundaries.
 */

/**
 * Presets only change the accent stamp. The stock (paper), the ink, the
 * hairlines and the two typefaces are the system, so every preset is described
 * by the same paper swatch plus its own accent — which is also exactly what
 * the config drawer previews.
 */
const PRESET_PAPER = '#FBFAF8'

export const THEME_PRESETS = [
  {
    value: 'default',
    name: 'Signal',
    // The house stamp: an ink-blue plate on paper.
    swatches: [PRESET_PAPER, '#1B5FC4'],
  },
  {
    value: 'rose-garden',
    name: 'Rose',
    swatches: [PRESET_PAPER, '#B23A6A'],
  },
  {
    value: 'anthropic',
    name: 'Clay',
    swatches: [PRESET_PAPER, '#B04A24'],
  },
  {
    value: 'simple-large',
    name: 'Ink blue',
    swatches: [PRESET_PAPER, '#1B5FC4'],
  },
  {
    value: 'underground',
    name: 'Violet',
    swatches: [PRESET_PAPER, '#6D4AA8'],
  },
  {
    value: 'lake-view',
    name: 'Teal',
    swatches: [PRESET_PAPER, '#0E7C6B'],
  },
  {
    value: 'sunset-glow',
    name: 'Burnt orange',
    swatches: [PRESET_PAPER, '#C2410C'],
  },
  {
    value: 'forest-whisper',
    name: 'Forest',
    swatches: [PRESET_PAPER, '#1F6B4A'],
  },
  {
    value: 'ocean-breeze',
    name: 'Cobalt',
    swatches: [PRESET_PAPER, '#1D4ED8'],
  },
  {
    value: 'lavender-dream',
    name: 'Lavender',
    swatches: [PRESET_PAPER, '#6D28D9'],
  },
] as const

export type ThemePreset = (typeof THEME_PRESETS)[number]['value']
export type ThemeRadius = 'default' | 'none' | 'sm' | 'md' | 'lg' | 'xl'
export type ThemeScale = 'default' | 'sm' | 'lg' | 'xl'
export type ContentLayout = 'full' | 'centered'

/**
 * Font axis for the theme.
 *
 * - `default` — use the browser's sans-serif unless the active preset
 *   specifies its own font (Anthropic uses serif).
 * - `sans` — explicitly use Public Sans.
 * - `serif` — use Lora + CJK fallbacks. Monospace contexts keep their
 *   own family via Tailwind preflight and `.font-mono`.
 */
export type ThemeFont = 'default' | 'sans' | 'serif'

/**
 * The resolved (non-`default`) font value applied to the DOM. The provider
 * always sets `data-theme-font` to one of these concrete values so CSS only
 * needs simple attribute selectors (no `:not()` gymnastics, no per-preset
 * font branches).
 */
export type ResolvedThemeFont = 'system' | Exclude<ThemeFont, 'default'>

export type ThemeCustomization = {
  preset: ThemePreset
  font: ThemeFont
  radius: ThemeRadius
  scale: ThemeScale
  contentLayout: ContentLayout
}

export const DEFAULT_THEME_CUSTOMIZATION: ThemeCustomization = {
  preset: 'default',
  font: 'default',
  radius: 'default',
  scale: 'default',
  contentLayout: 'full',
}

export const THEME_PRESET_VALUES = new Set(
  THEME_PRESETS.map((p) => p.value)
) as ReadonlySet<ThemePreset>

export const THEME_FONT_VALUES: ReadonlySet<ThemeFont> = new Set([
  'default',
  'sans',
  'serif',
])

export const THEME_RADIUS_VALUES: ReadonlySet<ThemeRadius> = new Set([
  'default',
  'none',
  'sm',
  'md',
  'lg',
  'xl',
])

export const THEME_SCALE_VALUES: ReadonlySet<ThemeScale> = new Set([
  'default',
  'sm',
  'lg',
  'xl',
])

export const CONTENT_LAYOUT_VALUES: ReadonlySet<ContentLayout> = new Set([
  'full',
  'centered',
])

/**
 * Preset → default font mapping. Used by the provider to resolve the user's
 * `font: 'default'` preference against the active preset.
 *
 * Presets without a font override use the browser's sans-serif. Public
 * Sans is reserved for an explicit user choice.
 */
export const PRESET_DEFAULT_FONT: Partial<
  Record<ThemePreset, ResolvedThemeFont>
> = {
  anthropic: 'serif',
}

/**
 * Resolve a user font preference + active preset into the concrete font that
 * should drive the DOM. Pure function so it's safe to call inside both the
 * effect that applies the attribute and the UI preview that hints at what
 * `default` will render as.
 */
export function resolveThemeFont(
  font: ThemeFont,
  preset: ThemePreset
): ResolvedThemeFont {
  if (font === 'default') {
    return PRESET_DEFAULT_FONT[preset] ?? 'system'
  }
  return font
}
