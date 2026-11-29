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
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'

import { useChatPresets } from '@/features/chat/hooks/use-chat-presets'

export const Route = createFileRoute('/_authenticated/chat/')({
  component: ChatIndexRoute,
})

/**
 * `/chat` is the sidebar's Chat entry, but the only sibling route is
 * `/chat/$chatId` — so the bare path used to fall through to the 404 page, in
 * the middle of the console. Resolve it to the first configured preset, which
 * is where the sidebar entry points, instead of asking the operator to pick
 * from an error screen.
 */
function ChatIndexRoute() {
  const navigate = useNavigate()
  const { chatPresets } = useChatPresets()

  useEffect(() => {
    const first = chatPresets[0]
    navigate({
      to: '/chat/$chatId',
      params: { chatId: first?.id ?? '0' },
      replace: true,
    })
  }, [chatPresets, navigate])

  return null
}
