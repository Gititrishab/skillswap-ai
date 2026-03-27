'use client'

import React, { useEffect, useState, useTransition } from 'react'
import { createClient } from '@/utils/supabase/client'
import { X, MessageCircle, Clock, CheckCircle2, Bell, CheckCheck, ArrowRight, Check, X as Close, User } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { acceptSwapRequest, rejectSwapRequest } from '@/app/actions/swaps'
import { toast } from 'sonner'
import { useNotificationState } from '@/context/NotificationContext'

interface NotificationBarProps {
  userId: string
}

export default function NotificationBar({ userId }: NotificationBarProps) {
  const { isBarOpen: isOpen, setIsBarOpen: setIsOpen } = useNotificationState()
  const onClose = () => setIsOpen(false)
  const [swaps, setSwaps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isPending, startTransition] = useTransition()
  const supabase = createClient()
  const router = useRouter()

  const fetchSwaps = async () => {
    if (!userId) return
    const { data, error } = await supabase
      .from('swaps')
      .select('*, learner:profiles!learner_id(full_name)')
      .eq('expert_id', userId)
      .order('created_at', { ascending: false })
      .limit(20)
    
    if (error) {
        console.error('❌ Notification Fetch Error:', error)
    } else {
        if (data) setSwaps(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (!userId || !isOpen) return
    fetchSwaps()

    const channel = supabase
      .channel('notification-bar-swaps-message-ui')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'swaps', filter: `expert_id=eq.${userId}` },
        () => fetchSwaps()
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [userId, isOpen, supabase])

  const markAllAsSeen = async () => {
    await supabase.from('swaps').update({ is_seen: true }).eq('expert_id', userId)
    fetchSwaps()
  }

  const handleAccept = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    startTransition(async () => {
      try {
        await acceptSwapRequest(id)
        toast.success('Swap request accepted!')
        onClose()
      } catch (err) {
        toast.error('Failed to accept request')
      }
    })
  }

  const handleDecline = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    startTransition(async () => {
      try {
        await rejectSwapRequest(id)
        toast.success('Request declined')
        fetchSwaps()
      } catch (err) {
        toast.error('Failed to decline request')
      }
    })
  }

  const handleCardClick = async (swap: any) => {
    await supabase.from('swaps').update({ is_seen: true }).eq('id', swap.id)
    if (swap.status === 'accepted' || swap.status === 'completed') {
        onClose()
        router.push(`/chat/${swap.id}`)
    }
  }

  const pendingCount = swaps.filter(s => !s.is_seen).length

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[90]"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 220 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-zinc-950 border-l border-white/[0.05] z-[100] shadow-[0_40px_100px_rgba(0,0,0,0.8)] flex flex-col"
          >
            {/* Header */}
            <div className="p-8 border-b border-white/[0.05] bg-zinc-950">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-500/10 rounded-2xl flex items-center justify-center border border-indigo-500/20">
                    <Bell size={20} className="text-indigo-400" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-white tracking-tight">Inbox</h2>
                    {pendingCount > 0 && (
                      <span className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mt-0.5 animate-pulse">
                        {pendingCount} New Requests
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="w-10 h-10 flex items-center justify-center bg-zinc-900 border border-zinc-800 rounded-2xl text-zinc-500 hover:text-white hover:border-zinc-700 transition"
                >
                  <Close size={18} />
                </button>
              </div>
              
              {pendingCount > 0 && (
                <button
                  onClick={markAllAsSeen}
                  className="w-full mt-6 py-2.5 flex items-center justify-center gap-2 text-xs font-bold text-zinc-500 hover:text-indigo-400 border border-dashed border-zinc-800 rounded-xl hover:border-indigo-500/30 transition group"
                >
                  <CheckCheck size={14} className="group-hover:scale-110 transition shrink-0" />
                  Dismiss Unread
                </button>
              )}
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-zinc-950">
              {loading ? (
                Array(3).fill(0).map((_, i) => (
                  <div key={i} className="animate-pulse flex gap-4 p-5 rounded-3xl bg-zinc-900/50">
                    <div className="w-12 h-12 bg-zinc-800 rounded-2xl shrink-0" />
                    <div className="flex-1 space-y-2 mt-1">
                      <div className="h-3 bg-zinc-800 rounded-full w-3/4" />
                      <div className="h-2 bg-zinc-800 rounded-full w-1/2 opacity-50" />
                    </div>
                  </div>
                ))
              ) : swaps.length > 0 ? (
                swaps.map((swap) => (
                  <motion.div
                    layout
                    key={swap.id}
                    onClick={() => handleCardClick(swap)}
                    className={`w-full text-left p-6 rounded-[2.5rem] border transition-all duration-300 relative group overflow-hidden ${
                      !swap.is_seen
                        ? 'bg-zinc-900/80 border-indigo-500/30 hover:bg-zinc-900 shadow-xl shadow-indigo-900/10 cursor-pointer'
                        : 'bg-zinc-900/20 border-zinc-900/50 opacity-40 hover:opacity-100'
                    }`}
                  >
                    {!swap.is_seen && (
                        <div className="absolute top-6 right-6 w-2 h-2 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                    )}
                    
                    <div className="flex flex-col gap-4 relative z-10">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border transition-all ${
                            !swap.is_seen 
                                ? 'bg-indigo-600 text-white border-transparent' 
                                : 'bg-zinc-800 text-zinc-500 border-zinc-800'
                        }`}>
                            {swap.status === 'pending' ? <MessageCircle size={20} /> : 
                             swap.status === 'rejected' ? <Close size={20} /> : <CheckCircle2 size={20} />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className={`text-base font-black truncate ${!swap.is_seen ? 'text-white' : 'text-zinc-500'}`}>
                            {swap.learner?.full_name || 'Expert Seeker'}
                            </h3>
                            <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">{new Date(swap.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {/* THE MESSAGE CONTENT */}
                      <div className={`p-4 rounded-2xl ${!swap.is_seen ? 'bg-indigo-500/10' : 'bg-zinc-800/30'}`}>
                        <p className={`text-sm leading-relaxed ${!swap.is_seen ? 'text-zinc-200' : 'text-zinc-500 italic'}`}>
                          &quot;{swap.learner?.full_name || 'Someone'} wants help with <span className="text-white font-bold">{swap.skill_name || 'a new skill'}</span>.&quot;
                        </p>
                      </div>

                      {swap.status === 'pending' && (
                        <div className="flex gap-2">
                           <button
                             onClick={(e) => handleAccept(e, swap.id)}
                             disabled={isPending}
                             className="flex-1 py-3 bg-white text-black hover:bg-zinc-200 rounded-2xl text-xs font-black uppercase tracking-widest transition flex items-center justify-center gap-2"
                           >
                             <Check size={14} /> Accept
                           </button>
                           <button
                             onClick={(e) => handleDecline(e, swap.id)}
                             disabled={isPending}
                             className="px-4 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded-2xl text-xs font-black transition"
                           >
                             <Close size={14} />
                           </button>
                        </div>
                      )}

                      {(swap.status === 'accepted' || swap.status === 'completed') && (
                        <div className="flex items-center justify-between border-t border-white/[0.03] pt-3 mt-1">
                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                                Status: {swap.status}
                            </span>
                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-tighter flex items-center gap-1 group-hover:translate-x-1 transition">
                                Enter Session <ArrowRight size={10} />
                            </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-[60vh] text-center p-8 opacity-40">
                  <div className="w-24 h-24 bg-zinc-900 border border-dashed border-zinc-800 rounded-full flex items-center justify-center mb-6">
                    <Bell size={32} className="text-zinc-800" />
                  </div>
                  <h3 className="text-lg font-black text-zinc-400">Empty State</h3>
                  <p className="text-sm text-zinc-600 mt-2 max-w-[200px] leading-relaxed">
                    New requests and notifications will appear here.
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-8 border-t border-white/[0.05] bg-zinc-950">
               <button
                 onClick={() => { router.push('/dashboard'); onClose(); }}
                 className="w-full py-4 bg-white/5 hover:bg-white/10 text-white rounded-3xl text-sm font-black uppercase tracking-widest transition-all shadow-xl"
               >
                 Go to Dashboard
               </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
