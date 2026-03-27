'use client'

import React, { createContext, useContext, useState, ReactNode } from 'react'
import { useNotifications } from '@/hooks/useNotifications'

interface NotificationContextProps {
  unreadCount: number
  setUnreadCount: React.Dispatch<React.SetStateAction<number>>
  isBarOpen: boolean
  setIsBarOpen: React.Dispatch<React.SetStateAction<boolean>>
}

const NotificationContext = createContext<NotificationContextProps | undefined>(undefined)

export function NotificationProvider({ children, userId }: { children: ReactNode; userId: string }) {
  const { unreadCount, setUnreadCount } = useNotifications(userId)
  const [isBarOpen, setIsBarOpen] = useState(false)

  return (
    <NotificationContext.Provider value={{ unreadCount, setUnreadCount, isBarOpen, setIsBarOpen }}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotificationState() {
  const context = useContext(NotificationContext)
  if (context === undefined) {
    throw new Error('useNotificationState must be used within a NotificationProvider')
  }
  return context
}
