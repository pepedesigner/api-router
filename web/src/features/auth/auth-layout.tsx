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
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { PeperouterMark } from '@/components/brand/peperouter-mark'
import { Skeleton } from '@/components/ui/skeleton'
import { useSystemConfig } from '@/hooks/use-system-config'
import { DEFAULT_LOGO } from '@/lib/constants'

type AuthLayoutProps = {
  children: React.ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const { t } = useTranslation()
  const { systemName, logo, loading } = useSystemConfig()

  /* The house mark is vector and inverts with the theme; an uploaded logo keeps
   * its own colours. Same rule as the header, the sidebar and the footer. */
  let brandMark = (
    <img
      src={logo}
      alt={t('Logo')}
      className='size-8 rounded-none object-cover'
    />
  )
  if (loading) {
    brandMark = <Skeleton className='absolute inset-0 rounded-none' />
  } else if (!logo || logo === DEFAULT_LOGO) {
    brandMark = <PeperouterMark size={32} />
  }

  return (
    <div className='relative grid h-svh max-w-none'>
      <Link
        to='/'
        className='absolute top-4 left-4 z-10 flex items-center gap-2 transition-opacity hover:opacity-80 sm:top-8 sm:left-8'
      >
        <div className='relative size-8'>{brandMark}</div>
        {loading ? (
          <Skeleton className='h-6 w-24' />
        ) : (
          <h1 className='text-xl font-medium'>{systemName}</h1>
        )}
      </Link>
      {/* The sheet, not a floating column: the form is a stamped plate with a
       * 2px ink rule across its head, the same object as a dialog. */}
      <div className='container flex items-start justify-center pt-24 sm:pt-[17vh]'>
        {/* A fixed top offset keeps the head rule on the same line across
         *  sign-in, sign-up and forgot-password, so moving between them does
         *  not jump the whole form. */}
        <div className='border-border bg-card rule-t-strong mx-auto flex w-full flex-col space-y-2 border px-5 py-6 sm:w-[480px] sm:px-8 sm:py-8 [&_input]:h-11'>
          {children}
        </div>
      </div>
    </div>
  )
}
