'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { acceptSwapRequest, rejectSwapRequest } from '@/app/actions/swaps'
import { User, MessageCircle, Check, X, Clock } from 'lucide-react'

type SwapRequest = {
  id: string
  goal: string
  created_at: string
  learner: { full_name: string }
}

export default function IncomingRequests({ requests }: { requests: SwapRequest[] }) {
  const [loadingId, setLoadingId] = useState<string | null>(null)

  async function handleAccept(id: string) {
    setLoadingId(id)
    try {
      await acceptSwapRequest(id)
    } finally {
      setLoadingId(null)
    }
  }

  async function handleReject(id: string) {
    setLoadingId(id)
    try {
      await rejectSwapRequest(id)
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {requests.map((req) => (
          <motion.div
            key={req.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden group shadow-lg"
          >
            <div className="p-5 flex flex-col md:flex-row gap-5 items-start">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-xl font-bold flex-shrink-0 shadow-lg shadow-indigo-900/20">
                {req.learner?.full_name?.[0]?.toUpperCase() || <User size={20} />}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-white truncate">{req.learner?.full_name}</h3>
                  <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full font-black uppercase tracking-tighter flex items-center gap-1">
                    <Clock size={8} /> New Request
                  </span>
                </div>
                <p className="text-sm text-zinc-300 font-medium leading-relaxed italic line-clamp-3">
                  &quot;{req.goal}&quot;
                </p>
                <p className="text-[10px] text-zinc-500 mt-3 font-medium uppercase tracking-widest">
                  Received {new Date(req.created_at).toLocaleDateString()}
                </p>
              </div>

              <div className="flex gap-2 w-full md:w-auto">
                <button
                  onClick={() => handleAccept(req.id)}
                  disabled={!!loadingId}
                  className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-sm transition shadow-lg shadow-emerald-900/20 ${
                    loadingId === req.id ? 'opacity-50 cursor-not-allowed' : 'active:scale-95'
                  }`}
                >
                  {loadingId === req.id ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Check size={16} />
                  )}
                  {loadingId === req.id ? 'Accepting...' : 'Accept'}
                </button>
                <button
                  onClick={() => handleReject(req.id)}
                  disabled={!!loadingId}
                  className="px-3 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded-xl transition disabled:opacity-50"
                  title="Decline"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            {/* Bottom Progress Bar Decoration */}
            <div className="h-1 w-full bg-zinc-800 relative">
               <div className="absolute top-0 left-0 h-full w-1/3 bg-indigo-500 animate-[pulse_2s_infinite]" />
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {requests.length === 0 && (
        <div className="p-12 text-center bg-zinc-900/40 border border-dashed border-zinc-800 rounded-3xl">
          <MessageCircle size={40} className="mx-auto text-zinc-700 mb-4" />
          <h3 className="text-lg font-bold text-zinc-400">All caught up!</h3>
          <p className="text-zinc-600 text-sm">New swap requests for your skills will appear here.</p>
        </div>
      )}
    </div>
  )
}
