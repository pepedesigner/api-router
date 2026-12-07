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
import { useId } from 'react'

import { cn } from '@/lib/utils'

type ApiRouterMarkProps = {
  /** Rendered edge length in px. The mark is drawn on a 24-unit square. */
  size?: number
  /** Accessible name. Omit when the mark sits next to the wordmark. */
  title?: string
  className?: string
}

/**
 * The API Router mark: a stencilled **A** on a rounded plate, its crossbar
 * stamped in the accent.
 *
 * The construction follows the interface's own rules:
 *
 *   1. A rounded tile — the same corner the rest of the product carries.
 *   2. The letter is *cut out* of the tile rather than drawn on it, so the
 *      counter stays open at 16px.
 *   3. The crossbar is the one accent, drawn in `--stamp` — the same colour
 *      that marks focus and the current nav item.
 *
 * The plate is `currentColor` and the letter is `--background`, so on paper the
 * mark is an ink tile with a paper letter, and on ink stock (the footer) it
 * inverts by itself — one asset, both stocks, and every accent preset
 * reprints it.
 */
export function ApiRouterMark({
  size = 24,
  title,
  className,
}: ApiRouterMarkProps) {
  const titleId = useId()

  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 24 24'
      className={cn('block shrink-0', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-labelledby={title ? titleId : undefined}
      focusable='false'
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <rect width='24' height='24' rx='5' fill='currentColor' />
      <path
        d='M12 3.4 19.6 20.2H15.1L13.6 16.6H10.4L8.9 20.2H4.4Z M12 10.4 13.1 14.4H10.9Z'
        fill='var(--background)'
        fillRule='evenodd'
      />
      <rect x='8.9' y='16.4' width='6.2' height='2.4' fill='var(--stamp)' />
    </svg>
  )
}
