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
import { queryOptions, type QueryClient } from '@tanstack/react-query'

import { getSelf } from '@/lib/api'
import { useAuthStore, type AuthUser } from '@/stores/auth-store'

/**
 * Single source of truth for `/api/user/self`.
 *
 * `self` is user-scoped, so unlike `/api/status` it cannot be shared across
 * accounts — but within one session every consumer (wallet, console overview,
 * profile dropdown) must read the same cache entry, otherwise a top-up updates
 * the wallet card while the header and dashboard keep the stale balance.
 *
 * The query's `queryFn` also writes the fresh user back into the auth store,
 * so anything reading `useAuthStore(s => s.auth.user.quota)` stays in sync.
 */
export const SELF_QUERY_KEY = ['self'] as const

export type SelfUser = AuthUser & Record<string, unknown>

/**
 * The backend returns `{ success, message, data }`. `getSelf` runs with
 * `skipErrorHandler`, so surface a failure here instead of letting the caller
 * render a zero balance.
 */
async function fetchSelf(): Promise<SelfUser> {
  const response = await getSelf()
  if (!response?.success || !response.data) {
    throw new Error(response?.message || 'Failed to load the current user')
  }
  const user = response.data as SelfUser
  syncSelfToAuthStore(user)
  return user
}

export const selfQueryOptions = queryOptions({
  queryKey: SELF_QUERY_KEY,
  queryFn: fetchSelf,
  // A balance is cheap to refetch and changes after every top-up or request.
  staleTime: 30 * 1000,
})

/**
 * Push a fresh `self` payload into the auth store. Every component that reads
 * the user from the store (header, dashboard, profile) picks it up from here.
 */
export function syncSelfToAuthStore(user: SelfUser | null | undefined): void {
  if (!user) return
  useAuthStore.getState().auth.setUser(user)
}

/**
 * Refetch `self` and mirror the result into the auth store.
 *
 * Use this after an action that changes the balance (top-up, redemption,
 * transfer). It goes through React Query so cached readers update too; a
 * failure is swallowed on purpose — the mutation that triggered the refresh
 * has already reported its own result, and a stale balance is recoverable.
 */
export async function refreshSelf(
  queryClient: QueryClient
): Promise<SelfUser | undefined> {
  try {
    const user = await queryClient.fetchQuery({
      ...selfQueryOptions,
      staleTime: 0,
    })
    syncSelfToAuthStore(user)
    return user
  } catch {
    return undefined
  }
}
