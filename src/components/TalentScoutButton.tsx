'use client'

import { useState } from 'react'
import { SkillInterview } from './SkillInterview'
import { Sparkles } from 'lucide-react'

interface TalentScoutButtonProps {
  hasSkills: boolean
}

export function TalentScoutButton({ hasSkills }: TalentScoutButtonProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="group w-full flex items-center gap-4 p-5 rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-900/30 to-purple-900/20 hover:from-indigo-900/50 hover:to-purple-900/40 transition-all duration-300 text-left"
      >
        <div className="shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-900/40 group-hover:scale-110 transition-transform">
          <Sparkles size={22} className="text-white" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-semibold text-white text-base">AI Talent Scout</span>
            {!hasSkills && (
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
                Start Here
              </span>
            )}
          </div>
          <p className="text-zinc-400 text-sm">
            {hasSkills
              ? 'Add more skills — tell the AI what else you can offer'
              : 'Let our AI interview you to discover your skills and what you can offer the community'}
          </p>
        </div>
        <div className="text-indigo-400 text-xl group-hover:translate-x-1 transition-transform">→</div>
      </button>

      {open && <SkillInterview onClose={() => setOpen(false)} />}
    </>
  )
}
