'use client'

import { useState } from 'react'
import { Plus, X } from 'lucide-react'

export function TaskFormToggle({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)

  return (
    <div>
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="w-full flex items-center justify-center gap-2 py-3 border border-dashed border-zinc-700 hover:border-indigo-500/50 hover:bg-zinc-900/50 rounded-2xl text-sm text-zinc-400 hover:text-indigo-300 transition"
        >
          <Plus size={16} /> Post a New Task
        </button>
      ) : (
        <div className="relative">
          <button
            onClick={() => setOpen(false)}
            className="absolute top-4 right-4 z-10 p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg transition"
          >
            <X size={14} />
          </button>
          {children}
        </div>
      )}
    </div>
  )
}
