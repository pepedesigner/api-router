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
import i18next from 'i18next'
import { useState, useCallback } from 'react'
import { toast } from 'sonner'

import { handleServerError } from '@/lib/handle-server-error'

import { isApiSuccess } from '../api'
import {
  getHostedCheckoutErrorMessage,
  getHostedCheckoutUrl,
  getPaymentErrorTranslation,
  isSafeHttpCheckoutUrl,
} from '../lib'
import type { ApiResponse } from '../types'

type HostedCheckoutResponse = ApiResponse<unknown>

/**
 * Shared flow for providers that hand back a hosted checkout URL (Waffo
 * Pancake, NOWPayments). Same-tab redirect: the user-gesture context is lost
 * across the await, so popups get blocked.
 */
export function useHostedCheckoutPayment(
  requestCheckout: (amount: number) => Promise<HostedCheckoutResponse>
) {
  const [processing, setProcessing] = useState(false)

  const processCheckoutPayment = useCallback(
    async (topupAmount: number) => {
      setProcessing(true)

      try {
        const response = await requestCheckout(Math.floor(topupAmount))

        if (isApiSuccess(response)) {
          const checkoutUrl = getHostedCheckoutUrl(response.data)

          if (checkoutUrl) {
            if (!isSafeHttpCheckoutUrl(checkoutUrl)) {
              toast.error(i18next.t('Invalid payment redirect URL'))
              return false
            }
            toast.success(i18next.t('Redirecting to payment page...'))
            window.location.href = checkoutUrl
            return true
          }
        }

        handleServerError(response, undefined, {
          title:
            getPaymentErrorTranslation(response) ??
            getHostedCheckoutErrorMessage(response.message, response.data),
        })
        return false
      } catch (error) {
        handleServerError(error, i18next.t('Payment request failed'))
        return false
      } finally {
        setProcessing(false)
      }
    },
    [requestCheckout]
  )

  return { processing, processCheckoutPayment }
}
