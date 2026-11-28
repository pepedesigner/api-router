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
'use client'

import * as React from 'react'

import { cn } from '@/lib/utils'

/**
 * Print table.
 *
 * The reference data surface for the whole product: a 2px rule under the
 * header, 1px hairlines between rows, tabular numerals, and a flat neutral
 * tint on hover. No zebra striping, no borders around the table itself — the sheet
 * it sits on supplies the frame.
 */
function Table({
  className,
  withContainer = true,
  ...props
}: React.ComponentProps<'table'> & { withContainer?: boolean }) {
  const table = (
    <table
      data-slot='table'
      className={cn(
        'w-full caption-bottom border-collapse text-sm tabular-nums [font-family:var(--font-body)] [&_td]:text-sm [&_td]:font-normal [&_th]:text-sm [&_:is(th,td)_*]:[font-family:inherit] [&_:is(th,td)_*]:[font-size:inherit] [&_:is(th,td)_*]:[font-weight:inherit]',
        '[&_[data-table-text=secondary]]:text-xs [&_[data-table-text=secondary]]:font-normal [&_[data-table-text=secondary]]:text-muted-foreground',
        className
      )}
      {...props}
    />
  )

  if (!withContainer) return table

  return (
    <div
      data-slot='table-container'
      className='bg-card relative w-full overflow-x-auto overflow-y-hidden'
    >
      {table}
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return (
    <thead
      data-slot='table-header'
      className={cn('[&_tr]:border-b-2 [&_tr]:border-rule', className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
  return (
    <tbody
      data-slot='table-body'
      className={cn('[&>tr]:h-12 [&_tr:last-child]:border-b-0', className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
  return (
    <tfoot
      data-slot='table-footer'
      className={cn(
        'bg-muted border-t-2 border-rule font-medium [&>tr]:last:border-b-0',
        className
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
  return (
    <tr
      data-slot='table-row'
      className={cn(
        'group border-b border-border transition-colors hover:[background-color:var(--row-hover)] data-[state=selected]:bg-muted has-aria-expanded:[background-color:var(--row-hover)]',
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th
      data-slot='table-head'
      className={cn(
        // A head wraps rather than clips: "IP Restriction" cut to "IP RESTR"
        // is worse than two lines, and a wrapped head still aligns to the
        // first row's baseline.
        'text-foreground h-9 px-2 text-left align-bottom text-[0.6875rem] leading-tight font-semibold tracking-[0.07em] uppercase whitespace-normal [&:has([role=checkbox])]:pr-0 [&:has([role=checkbox])]:tracking-normal',
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
  return (
    <td
      data-slot='table-cell'
      className={cn(
        'px-2 py-2.5 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0',
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<'caption'>) {
  return (
    <caption
      data-slot='table-caption'
      className={cn('text-muted-foreground mt-3 text-left text-xs', className)}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
