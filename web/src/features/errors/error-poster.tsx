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
import type { ReactNode } from 'react'

interface ErrorPosterProps {
  /** The HTTP status the sheet is reporting, printed as the poster figure. */
  code: string
  title: string
  body: ReactNode
  actions: ReactNode
}

/**
 * One printed sheet for every error state: overline, mono status figure at the
 * page margin, a 2px rule, then the copy at reading measure. Error screens used
 * to be a centred shadcn template with a 112px heading; on this stock they are
 * the same object as every other page, just with a shorter body.
 */
export function ErrorPoster({ code, title, body, actions }: ErrorPosterProps) {
  return (
    <div className='flex min-h-svh flex-col justify-center px-4 py-16 sm:px-6'>
      <div className='poster-grid mx-auto w-full max-w-5xl items-start'>
        <p className='t-overline text-muted-foreground col-span-12'>
          {`(${code})`}
        </p>
        <p
          className='t-mono col-span-12 mt-2 font-semibold tracking-tight'
          style={{ fontSize: 'clamp(3.5rem, 9vw, 6.5rem)', lineHeight: 0.9 }}
        >
          {code}
        </p>
        <div className='border-rule col-span-12 mt-8 border-t-2 pt-6 md:col-span-6'>
          <h1 className='t-h2'>{title}</h1>
          <div className='t-body text-muted-foreground mt-3'>{body}</div>
          <div className='mt-6 flex flex-wrap gap-3'>{actions}</div>
        </div>
      </div>
    </div>
  )
}
