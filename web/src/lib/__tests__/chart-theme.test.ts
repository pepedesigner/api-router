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
import { ThemeManager } from '@visactor/vchart'
import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * The module keeps a "already registered" set so a theme is only handed to
 * VChart once. That state is module-level, so each test loads a fresh copy.
 */
async function loadModule() {
  vi.resetModules()
  return import('@/lib/chart-theme')
}

describe('poster chart theme', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('paints series with the poster swatches in a stable order', async () => {
    const { buildPosterChartTheme, POSTER_CHART_PALETTE } = await loadModule()

    const light = buildPosterChartTheme('light')
    const dark = buildPosterChartTheme('dark')

    expect(light.colorScheme.default.dataScheme).toEqual([
      ...POSTER_CHART_PALETTE.light,
    ])
    expect(dark.colorScheme.default.dataScheme).toEqual([
      ...POSTER_CHART_PALETTE.dark,
    ])
    // First series is the product's own blue in both stocks.
    expect(light.colorScheme.default.dataScheme[0]).toBe('#2370e8')
    expect(dark.colorScheme.default.dataScheme[0]).toBe('#5ea0ff')
  })

  it('sets every axis label in the structural face', async () => {
    const { buildPosterChartTheme } = await loadModule()
    const theme = buildPosterChartTheme('light')

    expect(theme.fontFamily).toContain('Inter Tight')
    expect(theme.axis.label.style.fontFamily).toContain('Inter Tight')
  })

  it('registers once per mode and makes the requested theme current', async () => {
    const { registerPosterChartThemes, POSTER_CHART_THEME } = await loadModule()
    const manager = { registerTheme: vi.fn(), setCurrentTheme: vi.fn() }

    expect(registerPosterChartThemes(manager, 'light')).toBe(
      POSTER_CHART_THEME.light
    )
    expect(manager.registerTheme).toHaveBeenCalledTimes(1)
    expect(manager.setCurrentTheme).toHaveBeenLastCalledWith(
      POSTER_CHART_THEME.light
    )

    expect(registerPosterChartThemes(manager, 'dark')).toBe(
      POSTER_CHART_THEME.dark
    )
    expect(manager.registerTheme).toHaveBeenCalledTimes(2)

    // Switching back must not register a third time.
    registerPosterChartThemes(manager, 'light')
    expect(manager.registerTheme).toHaveBeenCalledTimes(2)
    expect(manager.setCurrentTheme).toHaveBeenLastCalledWith(
      POSTER_CHART_THEME.light
    )
  })

  it('falls back to the built-in theme when VChart rejects the spec', async () => {
    const { registerPosterChartThemes } = await loadModule()
    const manager = {
      registerTheme: vi.fn(() => {
        throw new Error('invalid theme')
      }),
      setCurrentTheme: vi.fn(),
    }

    // Never throws: a broken spec must not take a chart down with it.
    expect(registerPosterChartThemes(manager, 'light')).toBe('light')
    expect(manager.setCurrentTheme).not.toHaveBeenCalled()
  })

  it('is accepted by the real VChart ThemeManager', async () => {
    // The strongest check available without a canvas: a live ThemeManager has
    // to register the spec and hand the theme back.
    const { registerPosterChartThemes, POSTER_CHART_THEME } = await loadModule()

    const { POSTER_CHART_PALETTE } = await loadModule()

    for (const mode of ['light', 'dark'] as const) {
      const name = registerPosterChartThemes(ThemeManager, mode)
      expect(name).toBe(POSTER_CHART_THEME[mode])

      // VChart resolved the spec: the registered theme carries our series
      // colours, not its own default blue/teal palette.
      const registered = ThemeManager.getTheme(name) as {
        colorScheme?: { default?: { dataScheme?: string[] } }
      }
      expect(registered?.colorScheme?.default?.dataScheme).toEqual([
        ...POSTER_CHART_PALETTE[mode],
      ])
    }
  })
})
