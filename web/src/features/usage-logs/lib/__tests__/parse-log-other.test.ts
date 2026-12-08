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
import { describe, expect, it, vi } from 'vitest'

import { parseLogOther } from '../format'

describe('parseLogOther', () => {
  it('parses a valid payload once and serves repeat calls from the cache', () => {
    const spy = vi.spyOn(JSON, 'parse')
    const raw = '{"request_plugins":["a"]}'

    expect(parseLogOther(raw)).toEqual({ request_plugins: ['a'] })
    expect(parseLogOther(raw)).toEqual({ request_plugins: ['a'] })

    // A row is rendered by several cells; only the first call should parse.
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mockRestore()
  })

  it('returns null for an empty value without parsing', () => {
    const spy = vi.spyOn(JSON, 'parse')
    expect(parseLogOther('')).toBeNull()
    expect(spy).not.toHaveBeenCalled()
    spy.mockRestore()
  })

  it('caches an unparseable value as null instead of throwing on every call', () => {
    const spy = vi.spyOn(JSON, 'parse')
    const emit = vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(parseLogOther('{not json')).toBeNull()
    expect(parseLogOther('{not json')).toBeNull()

    expect(spy).toHaveBeenCalledTimes(1)
    emit.mockRestore()
    spy.mockRestore()
  })
})
