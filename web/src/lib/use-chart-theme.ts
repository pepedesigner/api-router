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
import { useEffect, useRef, useState } from 'react'

import { useTheme } from '@/context/theme-provider'
import {
  registerPosterChartThemes,
  type PosterChartMode,
} from '@/lib/chart-theme'

/**
 * Lazy-load VChart's `ThemeManager`, register the Sodium poster themes and make
 * the one matching the resolved app theme current. Returns the theme name to
 * pass to `<VChart spec={{ theme }}>`, plus flags so consumers can defer chart
 * rendering until the theme is ready.
 *
 * The name matters: charts previously wrote `resolvedTheme === 'dark' ? 'dark'
 * : 'light'` inline, which pointed VChart at its own palette and put every
 * chart outside the design system.
 */
let themeManagerPromise: Promise<
  (typeof import('@visactor/vchart'))['ThemeManager']
> | null = null

export function useChartTheme() {
  const { resolvedTheme } = useTheme()
  const [themeReady, setThemeReady] = useState(false)
  const [chartTheme, setChartTheme] = useState<string>(
    resolvedTheme === 'dark' ? 'dark' : 'light'
  )
  const themeRef = useRef<
    (typeof import('@visactor/vchart'))['ThemeManager'] | null
  >(null)

  useEffect(() => {
    let cancelled = false
    const updateTheme = async () => {
      setThemeReady(false)
      if (!themeManagerPromise) {
        themeManagerPromise = import('@visactor/vchart').then(
          (m) => m.ThemeManager
        )
      }
      const ThemeManager = await themeManagerPromise
      if (cancelled) return
      themeRef.current = ThemeManager
      const mode: PosterChartMode = resolvedTheme === 'dark' ? 'dark' : 'light'
      setChartTheme(registerPosterChartThemes(ThemeManager, mode))
      setThemeReady(true)
    }
    updateTheme()
    return () => {
      cancelled = true
    }
  }, [resolvedTheme])

  return { resolvedTheme, themeReady, chartTheme }
}
