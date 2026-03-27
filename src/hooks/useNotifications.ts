'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export function useNotifications(userId: string | undefined) {
  const router = useRouter()
  const supabase = createClient()
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (!userId) return

    console.log('🔔 Initializing Real-time Notifications for User:', userId)

    // 1. Subscribe to SWAPS (Immediate & Persistent source)
    const swapsSub = supabase
      .channel('realtime_swaps')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'swaps',
          filter: `expert_id=eq.${userId}`,
        },
        (payload: any) => {
          console.log('📬 New Swap Request Received!', payload.new)
          
          // Play Ping Sound
          const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3')
          audio.play().catch(e => console.log('Audio play failed:', e))

          toast.success('New Skill Request!', {
            description: `Someone wants to learn ${payload.new.skill_name || 'from you'}.`,
            duration: 8000,
            action: {
              label: 'View',
              onClick: () => router.push('/dashboard')
            }
          })

          setUnreadCount(prev => prev + 1)
          router.refresh()
        }
      )
      .subscribe()

    // 2. Subscribe to UPDATES (for seen status)
    const updateSub = supabase
      .channel('swaps_updates')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'swaps',
          filter: `expert_id=eq.${userId}`,
        },
        () => {
           // Recalculate unread count on update
           fetchUnread()
           router.refresh()
        }
      )
      .subscribe()

    async function fetchUnread() {
        const { count } = await supabase
            .from('swaps')
            .select('*', { count: 'exact', head: true })
            .eq('expert_id', userId)
            .eq('is_seen', false)
        
        if (count !== null) setUnreadCount(count)
    }

    fetchUnread()

    return () => {
      supabase.removeChannel(swapsSub)
      supabase.removeChannel(updateSub)
    }
  }, [userId, router, supabase])

  return { unreadCount, setUnreadCount }
}
