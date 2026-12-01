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
import { render, screen, waitFor } from '@testing-library/react'
import { useTranslation } from 'react-i18next'
import { expect, test } from 'vitest'

import i18n, { initI18n } from '../config'

function Label() {
  const { t } = useTranslation()
  return <p>{t('Change language')}</p>
}

test('a language picked at runtime re-renders the sheet without a reload', async () => {
  localStorage.clear()
  // The shared test setup initializes an empty catalogue first; this test needs
  // the real one, bindings included, so the entry point's initializer runs here.
  await initI18n()
  render(<Label />)

  // English ships in the entry bundle, so the first paint is already resolved.
  expect(await screen.findByText('Change language')).toBeInTheDocument()

  // Every other catalogue arrives after `languageChanged` has fired; the store
  // event is what makes the new strings show up without a reload.
  await i18n.changeLanguage('ko')
  await waitFor(() => expect(screen.getByText('언어 변경')).toBeInTheDocument())
  expect(localStorage.getItem('i18nextLng')).toBe('ko')
})
