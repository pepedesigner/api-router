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
import { QueryClient } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { getSelf } from '@/lib/api'
import { SELF_QUERY_KEY, refreshSelf, selfQueryOptions } from '@/lib/self-query'
import { useAuthStore } from '@/stores/auth-store'

/**
 * Guards the contract that fixed the stale-balance bug: a refresh of `self`
 * must go through the shared query cache and must write the fresh user back
 * into the auth store, so the header and dashboard follow the wallet.
 */

vi.mock('@/lib/api', () => ({
  getSelf: vi.fn(),
}))

const mockedGetSelf = vi.mocked(getSelf)

function makeClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
}

describe('self query', () => {
  beforeEach(() => {
    useAuthStore.getState().auth.reset()
    mockedGetSelf.mockReset()
  })

  afterEach(() => {
    useAuthStore.getState().auth.reset()
  })

  test('the query reads /api/user/self once and caches the result', async () => {
    mockedGetSelf.mockResolvedValue({
      success: true,
      data: { id: 7, username: 'alice', role: 1, quota: 100 },
    })

    const client = makeClient()
    const first = await client.fetchQuery(selfQueryOptions)
    const second = await client.fetchQuery(selfQueryOptions)

    expect(first).toMatchObject({ id: 7, quota: 100 })
    expect(second).toMatchObject({ id: 7, quota: 100 })
    expect(mockedGetSelf).toHaveBeenCalledTimes(1)
    expect(client.getQueryData(SELF_QUERY_KEY)).toMatchObject({ quota: 100 })
  })

  test('refreshSelf mirrors the fresh user into the auth store', async () => {
    mockedGetSelf.mockResolvedValue({
      success: true,
      data: { id: 7, username: 'alice', role: 1, quota: 250 },
    })
    useAuthStore.getState().auth.setUser({
      id: 7,
      username: 'alice',
      role: 1,
      quota: 100,
    })

    await refreshSelf(makeClient())

    expect(useAuthStore.getState().auth.user?.quota).toBe(250)
  })

  test('a failed response surfaces instead of reporting a zero balance', async () => {
    mockedGetSelf.mockResolvedValue({
      success: false,
      message: 'session expired',
      data: undefined,
    })

    await expect(makeClient().fetchQuery(selfQueryOptions)).rejects.toThrow(
      'session expired'
    )
  })

  test('refreshSelf swallows a failure so it cannot fail the mutation', async () => {
    // The top-up or redemption that triggered the refresh already reported its
    // own result; a stale balance must not turn a success into an error.
    mockedGetSelf.mockRejectedValue(new Error('network down'))

    await expect(refreshSelf(makeClient())).resolves.toBeUndefined()
  })
})
