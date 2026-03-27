'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { completeOnboarding } from './actions'
import { Code, Users, Briefcase, BookOpen, User, Star } from 'lucide-react'

const categories = [
  {
    id: 'technical',
    title: 'Technical',
    description: 'Coding, Data, Engineering',
    icon: <Code className="w-8 h-8" />,
    color: 'border-blue-500/50',
    bgHover: 'hover:bg-blue-500/10',
    gradient: 'from-blue-600 to-cyan-500',
    text: 'text-blue-400',
  },
  {
    id: 'non-technical',
    title: 'Non-Technical',
    description: 'Marketing, Design, Finance',
    icon: <Briefcase className="w-8 h-8" />,
    color: 'border-amber-500/50',
    bgHover: 'hover:bg-amber-500/10',
    gradient: 'from-amber-500 to-orange-500',
    text: 'text-amber-400',
  },
  {
    id: 'soft-skills',
    title: 'Soft Skills',
    description: 'Communication, Leadership, Languages',
    icon: <Users className="w-8 h-8" />,
    color: 'border-emerald-500/50',
    bgHover: 'hover:bg-emerald-500/10',
    gradient: 'from-emerald-500 to-teal-500',
    text: 'text-emerald-400',
  },
]

const roles = [
  { id: 'learner', title: 'Learner', icon: <BookOpen className="w-5 h-5 mb-1" /> },
  { id: 'expert', title: 'Expert', icon: <Star className="w-5 h-5 mb-1" /> },
  { id: 'both', title: 'Both', icon: <User className="w-5 h-5 mb-1" /> },
]

export default function RoleSelectionForm({ error }: { error?: string }) {
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedRole, setSelectedRole] = useState<string>('')

  return (
    <form action={completeOnboarding} className="max-w-4xl w-full mx-auto p-4 flex flex-col items-center">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4 pb-2 bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">
          Welcome to SkillSwap
        </h1>
        <p className="text-lg text-zinc-400 max-w-xl mx-auto">
          To personalize your experience, please select your primary area of interest and how you plan to use the platform.
        </p>
      </div>

      <input type="hidden" name="category" value={selectedCategory} />
      <input type="hidden" name="role" value={selectedRole} />

      <div className="w-full mb-12">
        <h2 className="text-xl font-bold mb-6 text-zinc-200">1. Select your Primary Category</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <motion.button
              type="button"
              key={cat.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedCategory(cat.id)}
              className={`relative overflow-hidden text-left p-6 rounded-2xl border transition-all duration-300 ${
                selectedCategory === cat.id
                  ? `${cat.color} bg-zinc-800/80 shadow-[0_0_20px_rgba(0,0,0,0.2)] shadow-indigo-500/20`
                  : `border-zinc-800 bg-zinc-900/50 ${cat.bgHover} hover:border-zinc-700`
              }`}
            >
              {selectedCategory === cat.id && (
                <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${cat.gradient}`}></div>
              )}
              <div className={`mb-4 p-3 rounded-xl inline-flex bg-zinc-800/80 ${selectedCategory === cat.id ? cat.text : 'text-zinc-400'}`}>
                {cat.icon}
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">{cat.title}</h3>
              <p className="text-zinc-400">{cat.description}</p>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="w-full mb-10 transition-opacity duration-500" style={{ opacity: selectedCategory ? 1 : 0.4, pointerEvents: selectedCategory ? 'auto' : 'none' }}>
        <h2 className="text-xl font-bold mb-6 text-zinc-200">2. Select your Role</h2>
        <div className="grid grid-cols-3 gap-4">
          {roles.map((r) => (
            <button
              type="button"
              key={r.id}
              onClick={() => setSelectedRole(r.id)}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all duration-300 ${
                selectedRole === r.id
                  ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400'
                  : 'border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-400'
              }`}
            >
              {r.icon}
              <span className="font-medium">{r.title}</span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="w-full mb-6 p-4 bg-red-900/20 border border-red-900 rounded-xl text-red-200 text-center">
          {error}
        </div>
      )}

      <motion.button
        type="submit"
        disabled={!selectedCategory || !selectedRole}
        whileHover={selectedCategory && selectedRole ? { scale: 1.05 } : {}}
        className={`px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 ${
          selectedCategory && selectedRole
            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
            : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
        }`}
      >
        Complete Setup
      </motion.button>
    </form>
  )
}
