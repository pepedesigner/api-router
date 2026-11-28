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
import type { CSSProperties } from 'react'

export type UserAvatarStyle = Pick<CSSProperties, 'backgroundColor' | 'color'>

/**
 * User avatars are an ink plate with a paper initial — the same plate in the
 * console header, the profile dropdown and a log row. They used to hash into a
 * random HSL hue per name, which put a dozen unrelated colours into a single
 * table and fought the one accent the system allows.
 *
 * The tokens are used instead of literals so the plate inverts on ink stock.
 */
export function getUserAvatarStyle(name: string): UserAvatarStyle {
  void name
  return {
    backgroundColor: 'var(--foreground)',
    color: 'var(--background)',
  }
}

export function getUserAvatarFallback(name: string): string {
  return name.trim().charAt(0).toUpperCase() || '?'
}
