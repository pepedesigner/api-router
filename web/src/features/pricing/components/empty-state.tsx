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
import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'

export interface EmptyStateProps {
  searchQuery?: string
  hasActiveFilters: boolean
  onClearFilters: () => void
}

export function EmptyState(props: EmptyStateProps) {
  const { t } = useTranslation()
  const hasSearch = Boolean(props.searchQuery?.trim())

  return (
    <div className='poster-plate flex flex-wrap items-baseline gap-x-4 gap-y-3 px-5 py-4'>
      <span className='flex items-center gap-2'>
        <Search className='text-muted-foreground size-3.5 shrink-0' />
        <span className='t-small'>{t('No models found')}</span>
      </span>
      <p className='t-small text-muted-foreground min-w-0 flex-1'>
        {hasSearch
          ? t(
              'No results for "{{query}}". Try adjusting your search or filters.',
              {
                query: props.searchQuery,
              }
            )
          : t('No models match your current filters.')}
      </p>
      {(props.hasActiveFilters || hasSearch) && (
        <Button variant='outline' size='sm' onClick={props.onClearFilters}>
          {t('Clear all filters')}
        </Button>
      )}
    </div>
  )
}
