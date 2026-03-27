'use client'

import { useNotifications } from '@/hooks/useNotifications'

export function NotificationListener({ userId }: { userId: string }) {
  useNotifications(userId)
  return null
}
