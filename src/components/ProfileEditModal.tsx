'use client'

import { useState } from 'react'
import { X, Plus, Trash2, Sparkles, Loader2, Briefcase, GraduationCap, Award, Link2 } from 'lucide-react'
import { updateExperience, updateEducation, updateCertificates, updateSocialLinks } from '@/app/(app)/profile/actions'
import type { ExperienceEntry, EducationEntry, CertificateEntry, SocialLinks } from '@/types/profile'

const tabs = [
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'social', label: 'Links', icon: Link2 },
] as const

type TabId = typeof tabs[number]['id']

interface ProfileEditModalProps {
  onClose: () => void
  initialExperience: ExperienceEntry[]
  initialEducation: EducationEntry[]
  initialCertificates: CertificateEntry[]
  initialSocialLinks: SocialLinks
}

export function ProfileEditModal({
  onClose,
  initialExperience,
  initialEducation,
  initialCertificates,
  initialSocialLinks,
}: ProfileEditModalProps) {
  const [tab, setTab] = useState<TabId>('experience')
  const [experience, setExperience] = useState<ExperienceEntry[]>(initialExperience)
  const [education, setEducation] = useState<EducationEntry[]>(initialEducation)
  const [certificates, setCertificates] = useState<CertificateEntry[]>(initialCertificates)
  const [socialLinks, setSocialLinks] = useState<SocialLinks>(initialSocialLinks)
  const [saving, setSaving] = useState(false)
  const [polishing, setPolishing] = useState<string | null>(null)

  async function magicPolish(index: number) {
    const entry = experience[index]
    if (!entry.description.trim()) return
    setPolishing(entry.id)

    try {
      const res = await fetch('/api/magic-polish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: entry.description, type: 'experience' }),
      })
      const { polished } = await res.json()
      if (polished) {
        setExperience(prev => prev.map((e, i) => i === index ? { ...e, description: polished } : e))
      }
    } catch { /* ignore */ }
    setPolishing(null)
  }

  function addExperience() {
    setExperience(prev => [...prev, {
      id: crypto.randomUUID(),
      role: '', company: '', description: '', start_date: '', end_date: '',
    }])
  }

  function addEducation() {
    setEducation(prev => [...prev, {
      id: crypto.randomUUID(),
      degree: '', institution: '', year: '',
    }])
  }

  function addCertificate() {
    setCertificates(prev => [...prev, {
      id: crypto.randomUUID(),
      name: '', issuer: '', year: '', url: '',
    }])
  }

  async function handleSave() {
    setSaving(true)
    try {
      if (tab === 'experience') await updateExperience(experience)
      else if (tab === 'education') await updateEducation(education)
      else if (tab === 'certificates') await updateCertificates(certificates)
      else if (tab === 'social') await updateSocialLinks(socialLinks)
    } catch (err) {
      console.error(err)
    }
    setSaving(false)
    onClose()
  }

  const inputClass = 'w-full rounded-lg px-3 py-2 bg-zinc-800 border border-zinc-700 text-white text-sm placeholder:text-zinc-500 focus:ring-2 focus:ring-indigo-500 outline-none transition'

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-fade-in">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 shrink-0">
          <h2 className="text-lg font-bold text-white">Edit Profile</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition">
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-zinc-800 px-5 shrink-0 overflow-x-auto">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-b-2 transition whitespace-nowrap ${
                tab === t.id
                  ? 'text-indigo-400 border-indigo-400'
                  : 'text-zinc-500 border-transparent hover:text-zinc-300'
              }`}
            >
              <t.icon size={14} /> {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">

          {/* Experience */}
          {tab === 'experience' && (
            <>
              {experience.map((entry, i) => (
                <div key={entry.id} className="bg-zinc-800/50 border border-zinc-700 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400 font-medium">Experience #{i + 1}</span>
                    <button onClick={() => setExperience(prev => prev.filter((_, j) => j !== i))} className="p-1 text-zinc-500 hover:text-red-400 transition">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input className={inputClass} placeholder="Role / Title" value={entry.role}
                      onChange={e => setExperience(prev => prev.map((x, j) => j === i ? { ...x, role: e.target.value } : x))} />
                    <input className={inputClass} placeholder="Company / Organization" value={entry.company}
                      onChange={e => setExperience(prev => prev.map((x, j) => j === i ? { ...x, company: e.target.value } : x))} />
                  </div>
                  <div className="relative">
                    <textarea className={`${inputClass} resize-none pr-10`} rows={2} placeholder="What did you do? (raw is fine — AI can polish it!)" value={entry.description}
                      onChange={e => setExperience(prev => prev.map((x, j) => j === i ? { ...x, description: e.target.value } : x))} />
                    <button
                      onClick={() => magicPolish(i)}
                      disabled={polishing === entry.id || !entry.description.trim()}
                      className="absolute right-2 top-2 p-1.5 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-600 hover:text-white disabled:opacity-30 transition"
                      title="Magic Polish — AI rewrite"
                    >
                      {polishing === entry.id ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input className={inputClass} type="month" placeholder="Start" value={entry.start_date}
                      onChange={e => setExperience(prev => prev.map((x, j) => j === i ? { ...x, start_date: e.target.value } : x))} />
                    <input className={inputClass} type="month" placeholder="End (leave empty if current)" value={entry.end_date || ''}
                      onChange={e => setExperience(prev => prev.map((x, j) => j === i ? { ...x, end_date: e.target.value } : x))} />
                  </div>
                  <input className={inputClass} placeholder="Proof link (optional)" value={entry.proof_link || ''}
                    onChange={e => setExperience(prev => prev.map((x, j) => j === i ? { ...x, proof_link: e.target.value } : x))} />
                </div>
              ))}
              <button onClick={addExperience} className="w-full flex items-center justify-center gap-2 py-2.5 border border-dashed border-zinc-700 hover:border-indigo-500/50 rounded-xl text-sm text-zinc-400 hover:text-indigo-300 transition">
                <Plus size={14} /> Add Experience
              </button>
            </>
          )}

          {/* Education */}
          {tab === 'education' && (
            <>
              {education.map((entry, i) => (
                <div key={entry.id} className="bg-zinc-800/50 border border-zinc-700 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400 font-medium">Education #{i + 1}</span>
                    <button onClick={() => setEducation(prev => prev.filter((_, j) => j !== i))} className="p-1 text-zinc-500 hover:text-red-400 transition">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <input className={inputClass} placeholder="Degree / Course" value={entry.degree}
                    onChange={e => setEducation(prev => prev.map((x, j) => j === i ? { ...x, degree: e.target.value } : x))} />
                  <div className="grid grid-cols-2 gap-3">
                    <input className={inputClass} placeholder="Institution" value={entry.institution}
                      onChange={e => setEducation(prev => prev.map((x, j) => j === i ? { ...x, institution: e.target.value } : x))} />
                    <input className={inputClass} placeholder="Year (e.g. 2024)" value={entry.year}
                      onChange={e => setEducation(prev => prev.map((x, j) => j === i ? { ...x, year: e.target.value } : x))} />
                  </div>
                </div>
              ))}
              <button onClick={addEducation} className="w-full flex items-center justify-center gap-2 py-2.5 border border-dashed border-zinc-700 hover:border-indigo-500/50 rounded-xl text-sm text-zinc-400 hover:text-indigo-300 transition">
                <Plus size={14} /> Add Education
              </button>
            </>
          )}

          {/* Certificates */}
          {tab === 'certificates' && (
            <>
              {certificates.map((entry, i) => (
                <div key={entry.id} className="bg-zinc-800/50 border border-zinc-700 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-400 font-medium">Certificate #{i + 1}</span>
                    <button onClick={() => setCertificates(prev => prev.filter((_, j) => j !== i))} className="p-1 text-zinc-500 hover:text-red-400 transition">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <input className={inputClass} placeholder="Certificate Name" value={entry.name}
                    onChange={e => setCertificates(prev => prev.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} />
                  <div className="grid grid-cols-2 gap-3">
                    <input className={inputClass} placeholder="Issuing Organization" value={entry.issuer}
                      onChange={e => setCertificates(prev => prev.map((x, j) => j === i ? { ...x, issuer: e.target.value } : x))} />
                    <input className={inputClass} placeholder="Year" value={entry.year}
                      onChange={e => setCertificates(prev => prev.map((x, j) => j === i ? { ...x, year: e.target.value } : x))} />
                  </div>
                  <input className={inputClass} placeholder="Certificate URL (optional)" value={entry.url || ''}
                    onChange={e => setCertificates(prev => prev.map((x, j) => j === i ? { ...x, url: e.target.value } : x))} />
                </div>
              ))}
              <button onClick={addCertificate} className="w-full flex items-center justify-center gap-2 py-2.5 border border-dashed border-zinc-700 hover:border-indigo-500/50 rounded-xl text-sm text-zinc-400 hover:text-indigo-300 transition">
                <Plus size={14} /> Add Certificate
              </button>
            </>
          )}

          {/* Social Links */}
          {tab === 'social' && (
            <div className="space-y-4">
              {(['github', 'linkedin', 'twitter', 'website'] as const).map(key => (
                <div key={key}>
                  <label className="text-xs font-medium text-zinc-400 block mb-1.5 capitalize">{key}</label>
                  <input className={inputClass} placeholder={`https://${key === 'website' ? 'yoursite.com' : `${key}.com/username`}`}
                    value={socialLinks[key] || ''}
                    onChange={e => setSocialLinks(prev => ({ ...prev, [key]: e.target.value }))} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-5 border-t border-zinc-800 shrink-0">
          <button onClick={onClose} className="px-4 py-2 text-sm text-zinc-400 hover:text-white transition">Cancel</button>
          <button onClick={handleSave} disabled={saving}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}
