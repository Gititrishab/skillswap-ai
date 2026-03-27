'use client'

import React from 'react'
import { Bell } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNotificationState } from '@/context/NotificationContext'

export function NotificationBell({ userId }: { userId: string }) {
  const { unreadCount, isBarOpen, setIsBarOpen } = useNotificationState()

  // Bell should only shake if there are UNREAD notifications AND the bar is NOT currently open
  const shouldShake = unreadCount > 0 && !isBarOpen

  return (
    <button 
      onClick={() => setIsBarOpen(true)}
      className="relative p-2.5 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-2xl transition-all group shrink-0 border border-transparent hover:border-zinc-800"
    >
      <motion.div
        animate={shouldShake ? {
          rotate: [0, -15, 15, -15, 15, 0],
          scale: [1, 1.1, 1],
        } : {}}
        transition={{
          repeat: shouldShake ? Infinity : 0,
          repeatDelay: 2,
          duration: 0.6
        }}
      >
        <Bell size={18} className={unreadCount > 0 ? 'text-indigo-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.4)]' : ''} />
      </motion.div>

      <AnimatePresence>
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0, opacity: 0, y: 5 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute top-1 right-1 w-5 h-5 bg-indigo-600 border-2 border-zinc-950 rounded-full flex items-center justify-center text-[10px] font-black text-white shadow-xl shadow-indigo-900/40"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}
