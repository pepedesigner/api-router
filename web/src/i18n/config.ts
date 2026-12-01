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
import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'

import { convertDetectedLanguage, toIntlLocale } from './languages'
import en from './locales/en.json'

/**
 * Only the fallback locale ships in the entry bundle. Every other catalogue is
 * a separate chunk fetched the first time that language is used, which keeps
 * several megabytes of translations off the critical path. `en` also acts as
 * the fallback so missing keys always resolve without a second network hop.
 */
type LocaleModule = {
  default: { translation: Record<string, unknown> }
}

const localeLoaders: Record<string, () => Promise<LocaleModule>> = {
  zhCN: () => import('./locales/zh.json'),
  zhTW: () => import('./locales/zh-TW.json'),
  fr: () => import('./locales/fr.json'),
  ru: () => import('./locales/ru.json'),
  ja: () => import('./locales/ja.json'),
  ko: () => import('./locales/ko.json'),
  es: () => import('./locales/es.json'),
  vi: () => import('./locales/vi.json'),
}

const loadedLocales = new Set<string>(['en'])

/** Map a runtime language tag onto one of our catalogue codes. */
function resolveLocaleCode(language: string): string | null {
  if (language in localeLoaders) return language
  const lower = language.toLowerCase()
  if (lower.startsWith('zh')) {
    const traditional =
      lower.includes('tw') ||
      lower.includes('hk') ||
      lower.includes('hant') ||
      lower.includes('mo')
    return traditional ? 'zhTW' : 'zhCN'
  }
  const base = lower.split('-')[0]
  return base in localeLoaders ? base : null
}

/** Fetch + register a catalogue. No-op for `en` or unsupported tags. */
export async function ensureLocaleBundle(language: string): Promise<void> {
  const code = resolveLocaleCode(language)
  if (!code || loadedLocales.has(code)) return
  const mod = await localeLoaders[code]()
  // Each catalogue is `{ translation: {...} }`, matching the bundle shape the
  // eager `resources` map used to provide.
  i18n.addResourceBundle(
    code,
    'translation',
    mod.default.translation,
    true,
    true
  )
  loadedLocales.add(code)
}

/**
 * Initialize i18next and resolve the detected catalogue before the first
 * render, so the UI never flashes raw keys. Await this in the entry point.
 */
export async function initI18n(): Promise<void> {
  await i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources: { en },
      fallbackLng: 'en',
      supportedLngs: ['en', 'zhCN', 'zhTW', 'ja', 'ko', 'es', 'fr', 'ru', 'vi'],
      load: 'currentOnly',
      nsSeparator: false, // Allow literal colons in keys (e.g., URLs, labels)
      debug: import.meta.env.DEV,
      interpolation: {
        escapeValue: false, // not needed for react as it escapes by default
      },
      // A catalogue arrives after `languageChanged` has already fired, so the
      // store event is the only signal that the new strings are in: without it
      // a switch renders the old language until the next reload.
      react: {
        bindI18n: 'languageChanged loaded',
        bindI18nStore: 'added removed',
      },
      detection: {
        // English is the site's own language: a first visit opens in English
        // whatever the browser asks for, and only an explicit pick — cached
        // here, or restored from the account's language setting — changes it.
        order: ['localStorage'],
        caches: ['localStorage'],
        // Browsers report `zh-CN`/`zh-TW`/`zh`; map them onto our `zhCN`/`zhTW`
        // codes (non-Chinese codes pass through for normal supportedLngs matching).
        convertDetectedLanguage,
      },
    })

  // The document has to name the language it is written in, and it can only be
  // the BCP-47 tag, so the interface code goes through the same conversion the
  // Intl formatters use.
  const syncDocumentLanguage = (language: string) => {
    document.documentElement.lang = toIntlLocale(language) ?? 'en'
  }

  await ensureLocaleBundle(i18n.language)
  syncDocumentLanguage(i18n.language)
  // Switching language later fetches that catalogue on demand; react-i18next
  // re-renders on the `added` event once the bundle lands.
  i18n.on('languageChanged', (language) => {
    syncDocumentLanguage(language)
    void ensureLocaleBundle(language)
  })
}

export default i18n
