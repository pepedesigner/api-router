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

type PeperouterMarkProps = {
  /** Rendered edge length in px. The mark is drawn on a 24-unit square. */
  size?: number
  /** Accessible name. Omit when the mark sits next to the wordmark. */
  title?: string
  className?: string
}

/**
 * The Peperouter mark: a printed tile with a stencilled **P**.
 *
 * The construction is the interface's own rules applied to a letterform:
 *
 *   1. A square plate. Zero radius, no gradient, no glow.
 *   2. The letter is *cut out* of the plate rather than drawn on it, so the
 *      counter and the bowl stay open at 16px — where a stroked bold P closes
 *      up into a blob.
 *   3. The stem is the one accent. A single 4-unit bar of `--sodium`, the same
 *      colour that marks the current nav item inside the product.
 *
 * The plate is `currentColor` and the letter is `--background`, so on paper the
 * mark is an ink tile with a paper letter, and on ink stock (the footer) it
 * inverts by itself — one asset, both stocks, and every accent preset
 * reprints it.
 */
export function PeperouterMark({
  size = 24,
  title,
  className,
}: PeperouterMarkProps) {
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
      <rect width='24' height='24' fill='currentColor' />
      <path
        d='M6 3H19V13H10V21H6Z M12 5H17V11H12Z'
        fill='var(--background)'
        fillRule='evenodd'
      />
      <rect x='6' y='3' width='4' height='18' fill='var(--sodium)' />
    </svg>
  )
}
