'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Shield, Star, User } from 'lucide-react'

import { motion } from 'framer-motion'

type ExpertProfile = {
  id: string
  full_name: string
  bio: string | null
  time_balance: string
  primary_category?: string
}

type SkillEntry = {
  id: string
  name: string
  is_verified: boolean
  proof: string | null
  profile: ExpertProfile
}

interface ExpertCardProps {
  profile: ExpertProfile
  skills: SkillEntry[]
}

const categoryStyles: Record<string, { border: string; glow: string; text: string; bg: string; badge: string }> = {
  technical: {
    border: 'border-blue-500/30',
    glow: 'shadow-blue-900/20',
    text: 'text-blue-400',
    bg: 'from-blue-600 to-cyan-500',
    badge: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  },
  'non-technical': {
    border: 'border-amber-500/30',
    glow: 'shadow-amber-900/20',
    text: 'text-amber-400',
    bg: 'from-amber-500 to-orange-500',
    badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  },
  'soft-skills': {
    border: 'border-emerald-500/30',
    glow: 'shadow-emerald-900/20',
    text: 'text-emerald-400',
    bg: 'from-emerald-500 to-teal-500',
    badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  },
}

export function ExpertCard({ profile, skills }: ExpertCardProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const category = profile.primary_category || 'technical'
  const styles = categoryStyles[category] || categoryStyles.technical

  function handleViewExpert() {
    setLoading(true)
    router.push(`/profile/${profile.id}`)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className={`relative bg-zinc-900 border rounded-2xl p-5 transition-all duration-300 group ${
        loading
          ? `border-indigo-500/50 shadow-lg shadow-indigo-900/20`
          : `${styles.border} hover:border-zinc-600 hover:shadow-lg ${styles.glow}`
      }`}
    >
      {/* Category Ribbon */}
      <div className={`absolute top-0 right-5 px-2 py-0.5 rounded-b-lg text-[10px] font-bold uppercase tracking-wider ${styles.badge} border-t-0`}>
        {category.replace('-', ' ')}
      </div>

      {/* Loading shimmer overlay */}
      {loading && (
        <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-500/5 to-transparent animate-shimmer" />
        </div>
      )}

      {/* Expert Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative">
          <div className={`w-11 h-11 bg-gradient-to-br ${styles.bg} rounded-xl flex items-center justify-center text-base font-bold text-white shrink-0`}>
            {profile.full_name?.[0]?.toUpperCase() || <User size={18} />}
          </div>
          {loading && (
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-indigo-500 border-2 border-zinc-900 animate-pulse" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm truncate text-white">
            {profile.full_name || 'Anonymous'}
          </h3>
          {profile.bio && (
            <p className="text-xs text-zinc-400 truncate">{profile.bio}</p>
          )}
        </div>
        <div className="text-right shrink-0">
          <span className={`text-xs ${styles.text} font-medium`}>
            {parseFloat(profile.time_balance).toFixed(1)} hr
          </span>
        </div>
      </div>

      {/* Skills */}
      <div className="flex flex-wrap gap-1.5 mb-4 line-clamp-2 h-14 overflow-hidden">
        {skills.map((skill) => (
          <span
            key={skill.id}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
              skill.is_verified
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20'
                : 'bg-zinc-800 text-zinc-300 border border-zinc-700'
            }`}
          >
            {skill.is_verified && (
              <Shield size={10} className="inline mr-1" />
            )}
            {skill.name.split(' — ')[0]}
          </span>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={handleViewExpert}
          disabled={loading}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all duration-150 ${
            loading
              ? 'bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 cursor-wait'
              : `bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 hover:border-zinc-600`
          }`}
        >
          {loading ? (
            <>
              <span className="w-3 h-3 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
              Loading…
            </>
          ) : (
            <>
              <User size={12} />
              View Expert
            </>
          )}
        </button>

        <a
          href={`/swaps/new/${profile.id}`}
          className={`flex items-center justify-center gap-1.5 px-4 py-2 bg-gradient-to-r ${styles.bg} text-white rounded-lg text-xs font-bold shadow-md transition-transform active:scale-95 hover:brightness-110`}
          tabIndex={loading ? -1 : 0}
        >
          <Star size={12} />
          Hire Expert
        </a>
      </div>
    </motion.div>
  )
}
