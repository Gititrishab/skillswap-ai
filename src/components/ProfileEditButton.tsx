'use client'

import { useState } from 'react'
import { Pencil, Sparkles, Loader2 } from 'lucide-react'
import { ProfileEditModal } from './ProfileEditModal'
import type { ExperienceEntry, EducationEntry, CertificateEntry, SocialLinks } from '@/types/profile'

interface ProfileEditButtonProps {
  experience: ExperienceEntry[]
  education: EducationEntry[]
  certificates: CertificateEntry[]
  socialLinks: SocialLinks
}

export function ProfileEditButton(props: ProfileEditButtonProps) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition">
        <Pencil size={14} /> Edit Profile
      </button>
      {open && <ProfileEditModal onClose={() => setOpen(false)} initialExperience={props.experience} initialEducation={props.education} initialCertificates={props.certificates} initialSocialLinks={props.socialLinks} />}
    </>
  )
}

interface MagicPolishButtonProps {
  fieldId: string
  text: string
  type: 'bio' | 'headline'
  onPolished: (text: string) => void
}

export function MagicPolishButton({ text, type, onPolished }: MagicPolishButtonProps) {
  const [loading, setLoading] = useState(false)

  async function polish() {
    if (!text.trim() || loading) return
    setLoading(true)
    try {
      const res = await fetch('/api/magic-polish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, type }),
      })
      const { polished } = await res.json()
      if (polished) onPolished(polished)
    } catch { /* ignore */ }
    setLoading(false)
  }

  return (
    <button onClick={polish} disabled={loading || !text.trim()} type="button"
      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-600 hover:text-white disabled:opacity-30 rounded-lg transition"
      title="Magic Polish — AI rewrite">
      {loading ? <Loader2 size={11} className="animate-spin" /> : <Sparkles size={11} />}
      Polish
    </button>
  )
}
