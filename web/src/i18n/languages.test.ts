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
import { describe, expect, test } from 'vitest'

import {
  INTERFACE_LANGUAGE_OPTIONS,
  convertDetectedLanguage,
  normalizeInterfaceLanguage,
  toIntlLocale,
} from './languages'

describe('convertDetectedLanguage', () => {
  test('maps browser BCP-47 Chinese tags onto interface codes', () => {
    expect(convertDetectedLanguage('zh-TW')).toBe('zhTW')
    expect(convertDetectedLanguage('zh-HK')).toBe('zhTW')
    expect(convertDetectedLanguage('zh-MO')).toBe('zhTW')
    expect(convertDetectedLanguage('zh-Hant-TW')).toBe('zhTW')
    expect(convertDetectedLanguage('zh')).toBe('zhCN')
    expect(convertDetectedLanguage('zh-CN')).toBe('zhCN')
    expect(convertDetectedLanguage('zh-Hans')).toBe('zhCN')
  })

  test('keeps already-normalized interface codes stable (localStorage round-trip)', () => {
    // i18next caches `zhTW`/`zhCN` (the supportedLngs codes) to localStorage,
    // and the detector runs this converter on the cached value at every page
    // load — if `zhTW` does not survive the round-trip, a user who picked
    // Traditional Chinese is flipped to Simplified on the next load and the
    // cache is overwritten, making the flip permanent.
    expect(convertDetectedLanguage('zhTW')).toBe('zhTW')
    expect(convertDetectedLanguage('zhCN')).toBe('zhCN')
  })

  test('resolves a regional tag onto the catalogue that ships its language', () => {
    expect(convertDetectedLanguage('fr-FR')).toBe('fr')
    expect(convertDetectedLanguage('ko-KR')).toBe('ko')
    expect(convertDetectedLanguage('es-419')).toBe('es')
    expect(convertDetectedLanguage('en-US')).toBe('en')
  })

  test('leaves an unsupported language alone so i18next falls back to English', () => {
    expect(convertDetectedLanguage('pt-BR')).toBe('pt-BR')
  })

  test('every listed interface language survives the stored-value round-trip', () => {
    for (const language of INTERFACE_LANGUAGE_OPTIONS) {
      expect(convertDetectedLanguage(language.code)).toBe(language.code)
    }
  })
})

describe('normalizeInterfaceLanguage', () => {
  test('keeps every listed language as it is', () => {
    for (const language of INTERFACE_LANGUAGE_OPTIONS) {
      expect(normalizeInterfaceLanguage(language.code)).toBe(language.code)
    }
  })

  test('falls back to English for an empty or unknown value', () => {
    expect(normalizeInterfaceLanguage(undefined)).toBe('en')
    expect(normalizeInterfaceLanguage(null)).toBe('en')
    expect(normalizeInterfaceLanguage('')).toBe('en')
    expect(normalizeInterfaceLanguage('pt-BR')).toBe('en')
  })
})

describe('toIntlLocale', () => {
  test('turns every interface language into a valid Intl tag', () => {
    for (const language of INTERFACE_LANGUAGE_OPTIONS) {
      const tag = toIntlLocale(language.code)
      expect(tag).toBeTruthy()
      expect(new Intl.NumberFormat(tag).resolvedOptions().locale).toBe(tag)
    }
  })

  test('maps the camelCase Chinese codes and drops an unusable value', () => {
    expect(toIntlLocale('zhCN')).toBe('zh-CN')
    expect(toIntlLocale('zhTW')).toBe('zh-TW')
    expect(toIntlLocale('not-a-locale-!!')).toBeUndefined()
    expect(toIntlLocale(undefined)).toBeUndefined()
  })
})
