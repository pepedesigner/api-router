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

import { getHostedCheckoutUrl, isSafeHttpCheckoutUrl } from '../hosted-checkout'

describe('getHostedCheckoutUrl', () => {
  test('returns a trimmed checkout URL from a provider envelope', () => {
    expect(
      getHostedCheckoutUrl({ checkout_url: '  https://pay.example/inv/1  ' })
    ).toBe('https://pay.example/inv/1')
  })

  test('returns null when the provider body has no checkout URL', () => {
    expect(getHostedCheckoutUrl(null)).toBeNull()
    expect(getHostedCheckoutUrl('https://pay.example/inv/1')).toBeNull()
    expect(getHostedCheckoutUrl({ checkout_url: 42 })).toBeNull()
  })
})

describe('isSafeHttpCheckoutUrl', () => {
  test('accepts absolute http and https URLs', () => {
    expect(isSafeHttpCheckoutUrl('https://pay.example/inv/1')).toBe(true)
    expect(isSafeHttpCheckoutUrl('http://localhost:3000/inv/1')).toBe(true)
  })

  test('rejects non-navigable schemes and relative URLs', () => {
    expect(isSafeHttpCheckoutUrl('javascript:alert(1)')).toBe(false)
    expect(isSafeHttpCheckoutUrl('data:text/html,hello')).toBe(false)
    expect(isSafeHttpCheckoutUrl('/wallet')).toBe(false)
    expect(isSafeHttpCheckoutUrl('   ')).toBe(false)
  })
})
