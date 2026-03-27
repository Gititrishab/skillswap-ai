'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Clock, 
  History, 
  CreditCard,
  ShieldCheck,
  AlertCircle
} from 'lucide-react'

type Transaction = {
  id: string
  amount: number
  type: 'swap_pay' | 'swap_earn' | 'refund' | 'top_up'
  status: 'completed' | 'pending' | 'cancelled'
  description: string
  created_at: string
}

interface WalletDashboardProps {
  balance: number
  pendingBalance: number
  transactions: Transaction[]
}

export default function WalletDashboard({ balance, pendingBalance, transactions }: WalletDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'history'>('overview')

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 p-4 md:p-0">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-6 border-b border-zinc-900">
        <div>
          <h1 className="text-3xl font-extrabold flex items-center gap-3">
            <Wallet className="text-indigo-500 w-8 h-8" /> User Wallet
          </h1>
          <p className="text-zinc-500 mt-1">Manage your time credits and transaction history.</p>
        </div>
      </div>

      {/* Tabs System */}
      <div className="flex p-1 bg-zinc-900/50 border border-zinc-800 rounded-xl w-fit">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${
            activeTab === 'overview' 
            ? 'bg-zinc-800 text-white shadow-lg border border-zinc-700' 
            : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <CreditCard className="w-4 h-4" /> Overview
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${
            activeTab === 'history' 
            ? 'bg-zinc-800 text-white shadow-lg border border-zinc-700' 
            : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <History className="w-4 h-4" /> History
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'overview' ? (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {/* Balance Card */}
            <div className="bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-indigo-500/20 rounded-3xl p-8 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-[60px] rounded-full group-hover:bg-indigo-500/20 transition-all duration-500" />
              <div className="relative">
                <p className="text-indigo-400 text-sm font-bold uppercase tracking-wider mb-2">Available Credits</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-6xl font-black text-white">{balance.toFixed(2)}</span>
                  <span className="text-xl text-zinc-400 font-medium">hr</span>
                </div>
                <div className="mt-8 flex items-center gap-2 text-zinc-400 text-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" /> Verified balance available for swaps
                </div>
              </div>
            </div>

            {/* Pending Balance Card */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-[60px] rounded-full group-hover:bg-amber-500/10 transition-all duration-500" />
              <div className="relative">
                <p className="text-amber-500 text-sm font-bold uppercase tracking-wider mb-2">Locked in Swaps</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-6xl font-black text-white">{pendingBalance.toFixed(2)}</span>
                  <span className="text-xl text-zinc-400 font-medium">hr</span>
                </div>
                <div className="mt-8 flex items-center gap-2 text-zinc-400 text-sm">
                  <Clock className="w-4 h-4 text-amber-500" /> Credits currently held in escrow
                </div>
              </div>
            </div>

            {/* Quick Actions Container (Placeholder if needed) */}
            <div className="md:col-span-2 p-6 bg-zinc-900/30 border border-zinc-800/50 rounded-2xl border-dashed">
                <div className="flex flex-col items-center text-center py-6">
                    <AlertCircle className="text-zinc-600 mb-3 w-8 h-8" />
                    <p className="text-zinc-500 text-sm max-w-sm">Every swap costs 1.0 time credit. Upon completion, the credit is moved from your locked balance to the expert's available balance.</p>
                </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="history"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar"
          >
            {transactions.length > 0 ? (
              transactions.map((tx) => (
                <div 
                  key={tx.id} 
                  className="bg-zinc-900/50 hover:bg-zinc-800/80 border border-zinc-800 p-5 rounded-2xl transition-all duration-300 flex items-center justify-between"
                >
                  <div className="flex items-center gap-5">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      tx.amount > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                    }`}>
                      {tx.type === 'swap_earn' ? <ArrowDownLeft /> : <ArrowUpRight />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-white capitalize">{tx.type.replace('_', ' ')}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tighter shadow-sm border ${
                          tx.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                        }`}>
                          {tx.status}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 mt-1">{tx.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-black ${tx.amount > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount.toFixed(1)} hr
                    </p>
                    <p className="text-[10px] text-zinc-600 font-medium">
                      {new Date(tx.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-20 text-center bg-zinc-900/40 border border-dashed border-zinc-800 rounded-3xl">
                <History className="mx-auto w-12 h-12 text-zinc-700 mb-4" />
                <h3 className="text-lg font-bold text-zinc-400">No Transaction History</h3>
                <p className="text-zinc-600 text-sm">Your swaps and earnings will appear here.</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
