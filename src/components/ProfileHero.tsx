'use client'

import { useState } from 'react'
import { ImageUploader } from './ImageUploader'
import { Wallet, Github, Linkedin, Globe } from 'lucide-react'
import { motion } from 'framer-motion'
import type { SocialLinks } from '@/types/profile'

interface ProfileHeroProps {
  userId: string
  fullName: string
  headline: string | null
  email: string
  bio: string | null
  avatarUrl: string | null
  coverUrl: string | null
  balance: string
  socialLinks: SocialLinks
  isOwnProfile: boolean
  children?: React.ReactNode // for edit button
}

export function ProfileHero({
  userId, fullName, headline, email, bio,
  avatarUrl, coverUrl, balance, socialLinks, isOwnProfile, children,
}: ProfileHeroProps) {
  const [avatar, setAvatar] = useState(avatarUrl)
  const [cover, setCover] = useState(coverUrl)

  return (
    <motion.div
      className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Cover */}
      {isOwnProfile ? (
        <ImageUploader userId={userId} type="cover" currentUrl={cover} onUploaded={setCover} />
      ) : (
        <div className="h-36 sm:h-48 w-full overflow-hidden relative" style={{ aspectRatio: '3/1' }}>
          {cover ? (
            <img src={cover} alt="Cover" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600" />
          )}
        </div>
      )}

      <div className="px-6 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 sm:-mt-16">
          {/* Avatar */}
          {isOwnProfile ? (
            <ImageUploader userId={userId} type="avatar" currentUrl={avatar} onUploaded={setAvatar} />
          ) : (
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-zinc-900 overflow-hidden bg-zinc-800 shadow-xl shrink-0">
              {avatar ? (
                <img src={avatar} alt={fullName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-4xl font-bold text-white">
                  {fullName[0]?.toUpperCase() || 'U'}
                </div>
              )}
            </div>
          )}

          {/* Info */}
          <div className="flex-1 min-w-0 pt-2">
            <h1 className="text-2xl font-bold text-white">{fullName}</h1>
            {headline && <p className="text-sm text-indigo-300 mt-0.5">{headline}</p>}
            {email && isOwnProfile && <p className="text-xs text-zinc-500 mt-1">{email}</p>}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/15 border border-indigo-500/25 rounded-lg">
              <Wallet size={14} className="text-indigo-400" />
              <span className="text-sm font-bold text-indigo-300">{balance} hr</span>
            </div>
            {children}
          </div>
        </div>

        {/* Bio */}
        {bio && <p className="text-sm text-zinc-300 mt-4 leading-relaxed">{bio}</p>}

        {/* Social */}
        {Object.values(socialLinks).some(v => v) && (
          <div className="flex gap-3 mt-4">
            {socialLinks.github && <a href={socialLinks.github} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-white transition"><Github size={16} /></a>}
            {socialLinks.linkedin && <a href={socialLinks.linkedin} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-white transition"><Linkedin size={16} /></a>}
            {socialLinks.website && <a href={socialLinks.website} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-white transition"><Globe size={16} /></a>}
          </div>
        )}
      </div>
    </motion.div>
  )
}
