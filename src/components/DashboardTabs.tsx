'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, Mail, Briefcase, Activity } from 'lucide-react'
import IncomingRequests from './IncomingRequests'
import Link from 'next/link'

type ChatSession = {
    id: string
    skill_name: string
    credits: number
    student: { full_name: string }
    expert: { full_name: string }
}

interface DashboardTabsProps {
    incomingSwaps: any[]
    chatSessions: ChatSession[]
    userId: string
}

export default function DashboardTabs({ incomingSwaps, chatSessions, userId }: DashboardTabsProps) {
    const [activeTab, setActiveTab] = useState<'requests' | 'chats'>('chats')

    const hasIncoming = incomingSwaps.length > 0

    return (
        <div className="space-y-6">
            <div className="flex border-b border-zinc-900 gap-8 relative overflow-x-auto whitespace-nowrap">
                <button
                    onClick={() => setActiveTab('chats')}
                    className={`pb-4 text-sm font-bold uppercase tracking-wider relative transition-all duration-300 ${
                        activeTab === 'chats' ? 'text-indigo-400' : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                >
                    <div className="flex items-center gap-2">
                        <MessageCircle size={14} /> Active Chats ({chatSessions.length})
                    </div>
                    {activeTab === 'chats' && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-500 rounded-t-full" />}
                </button>
                <button
                    onClick={() => setActiveTab('requests')}
                    className={`pb-4 text-sm font-bold uppercase tracking-wider relative transition-all duration-300 ${
                        activeTab === 'requests' ? 'text-indigo-400' : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                >
                    <div className="flex items-center gap-2">
                        <Mail size={14} /> Incoming Requests 
                        {hasIncoming && (
                            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                        )}
                    </div>
                    {activeTab === 'requests' && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-500 rounded-t-full" />}
                </button>
            </div>

            <AnimatePresence mode="wait">
                {activeTab === 'chats' ? (
                    <motion.div
                        key="chats"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="space-y-4"
                    >
                        {chatSessions.length > 0 ? (
                            chatSessions.map(cs => {
                                const isExpert = (cs as any).expert_id === userId
                                const otherName = isExpert
                                    ? (cs.student as { full_name: string })?.full_name
                                    : (cs.expert as { full_name: string })?.full_name
                                return (
                                    <Link key={cs.id} href={`/chat/${cs.id}`} className="flex items-center gap-4 p-5 bg-gradient-to-r from-zinc-900 to-zinc-900/40 border border-zinc-800 rounded-2xl hover:border-indigo-500/30 hover:bg-zinc-800/80 transition group">
                                        <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center shrink-0 border border-indigo-500/10 group-hover:bg-indigo-500/20 transition-all">
                                            <MessageCircle size={18} className="text-indigo-400" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-base font-extrabold text-white truncate">Chat with {otherName}</p>
                                            <div className="flex items-center gap-3 mt-1 text-xs text-zinc-500 font-medium tracking-tight">
                                                <span className="flex items-center gap-1"><Briefcase size={12} /> {cs.skill_name}</span>
                                                <span className="flex items-center gap-1 uppercase bg-emerald-500/10 text-emerald-400 px-2 rounded-full text-[9px] font-black">{cs.credits} credit</span>
                                            </div>
                                        </div>
                                        <Activity size={18} className="text-emerald-500/50 group-hover:text-emerald-400 transition-colors" />
                                    </Link>
                                )
                            })
                        ) : (
                            <div className="p-12 text-center bg-zinc-900/40 border border-dashed border-zinc-800 rounded-3xl">
                                <MessageCircle size={40} className="mx-auto text-zinc-700 mb-4" />
                                <h3 className="text-lg font-bold text-zinc-400">No active chats</h3>
                                <p className="text-zinc-600 text-sm">Start a swap to see your active conversations.</p>
                            </div>
                        )}
                    </motion.div>
                ) : (
                    <motion.div
                        key="requests"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                    >
                        <IncomingRequests requests={incomingSwaps} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
