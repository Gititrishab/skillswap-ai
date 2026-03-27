import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Shield, ExternalLink, Trash2, Briefcase, GraduationCap, Award } from 'lucide-react'
import { updateProfile, updateSkillVerification, deleteSkill } from './actions'
import { ProfileEditButton } from '@/components/ProfileEditButton'
import { ProfileHero } from '@/components/ProfileHero'
import type { ExperienceEntry, EducationEntry, CertificateEntry, SocialLinks } from '@/types/profile'

export default async function MyProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  const { data: rawProfile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const { data: skills } = await supabase.from('skills').select('*').eq('user_id', user.id)

  const experience = (rawProfile?.experience as ExperienceEntry[]) ?? []
  const education = (rawProfile?.education as EducationEntry[]) ?? []
  const certificates = (rawProfile?.certificates as CertificateEntry[]) ?? []
  const socialLinks = (rawProfile?.social_links as SocialLinks) ?? {}
  const balance = parseFloat(rawProfile?.time_balance ?? '0').toFixed(1)

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Hero with Image Upload */}
      <ProfileHero
        userId={user.id}
        fullName={rawProfile?.full_name || 'User'}
        headline={rawProfile?.headline || null}
        email={user.email ?? ''}
        bio={rawProfile?.bio || null}
        avatarUrl={rawProfile?.avatar_url || null}
        coverUrl={rawProfile?.cover_url || null}
        balance={balance}
        socialLinks={socialLinks}
        isOwnProfile={true}
      >
        <ProfileEditButton
          experience={experience}
          education={education}
          certificates={certificates}
          socialLinks={socialLinks}
        />
      </ProfileHero>

      {/* About / Edit Basic Info */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <h2 className="text-base font-semibold mb-4">About</h2>
        <form action={updateProfile} className="space-y-3">
          <input name="full_name" defaultValue={rawProfile?.full_name || ''} placeholder="Full Name"
            className="w-full rounded-lg px-3 py-2 bg-zinc-800 border border-zinc-700 text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition" />
          <input name="headline" defaultValue={rawProfile?.headline || ''} placeholder="Professional headline (e.g. Full-Stack Developer | AI Enthusiast)"
            className="w-full rounded-lg px-3 py-2 bg-zinc-800 border border-zinc-700 text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition" />
          <textarea name="bio" defaultValue={rawProfile?.bio || ''} rows={3} placeholder="Tell the community about yourself..."
            className="w-full rounded-lg px-3 py-2 bg-zinc-800 border border-zinc-700 text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition resize-none" />
          <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition">Save</button>
        </form>
      </div>

      {/* Verified Skills */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2"><Shield size={16} /> Verified Skills</h2>
        {skills && skills.length > 0 ? (
          <div className="space-y-3">
            {skills.map((skill) => (
              <div key={skill.id} className="bg-zinc-800/50 border border-zinc-700 rounded-xl p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-2.5">
                    {skill.is_verified ? (
                      <div className="w-5 h-5 mt-0.5 bg-amber-400 rounded-full flex items-center justify-center shrink-0" title="Gold Verified">
                        <Shield size={10} className="text-zinc-900" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 mt-0.5 bg-zinc-600 rounded-full shrink-0" />
                    )}
                    <div>
                      <span className="text-sm font-medium text-white">{skill.name}</span>
                      {skill.is_verified && <span className="ml-2 text-xs text-amber-400 font-medium">✓ Gold Verified</span>}
                      {skill.proof && <p className="text-xs text-zinc-400 mt-1 flex items-center gap-1"><ExternalLink size={10} />{skill.proof}</p>}
                    </div>
                  </div>
                  <form action={deleteSkill}>
                    <input type="hidden" name="skill_id" value={skill.id} />
                    <button className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"><Trash2 size={14} /></button>
                  </form>
                </div>
                {!skill.is_verified && (
                  <form action={updateSkillVerification} className="flex gap-2 mt-3">
                    <input type="hidden" name="skill_id" value={skill.id} />
                    <input name="proof" required placeholder="Add proof to verify (URL, cert, etc.)"
                      className="flex-1 rounded-lg px-3 py-2 bg-zinc-900 border border-zinc-600 text-white text-xs focus:ring-2 focus:ring-amber-500 outline-none transition" />
                    <button type="submit" className="px-3 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-medium transition">Verify</button>
                  </form>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-zinc-500 text-center py-4">No skills yet. Use the AI Talent Scout on the dashboard!</p>
        )}
      </div>

      {/* Experience Timeline */}
      {experience.length > 0 && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-base font-semibold mb-4 flex items-center gap-2"><Briefcase size={16} /> Experience</h2>
          <div className="relative pl-6 border-l-2 border-zinc-700 space-y-6">
            {experience.map(exp => (
              <div key={exp.id} className="relative">
                <div className="absolute -left-[25px] top-1 w-3 h-3 rounded-full bg-indigo-500 border-2 border-zinc-900" />
                <h3 className="text-sm font-semibold text-white">{exp.role}</h3>
                <p className="text-xs text-indigo-300">{exp.company}</p>
                <p className="text-xs text-zinc-500 mt-0.5">{exp.start_date || 'N/A'} — {exp.end_date || 'Present'}</p>
                {exp.description && <p className="text-sm text-zinc-400 mt-2 leading-relaxed">{exp.description}</p>}
                {exp.proof_link && (
                  <a href={exp.proof_link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 mt-2 transition">
                    <ExternalLink size={10} /> View Proof
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education & Certificates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {education.length > 0 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            <h2 className="text-base font-semibold mb-4 flex items-center gap-2"><GraduationCap size={16} /> Education</h2>
            <div className="space-y-3">
              {education.map(edu => (
                <div key={edu.id} className="bg-zinc-800/40 rounded-lg p-3">
                  <p className="text-sm font-medium text-white">{edu.degree}</p>
                  <p className="text-xs text-zinc-400">{edu.institution} · {edu.year}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {certificates.length > 0 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            <h2 className="text-base font-semibold mb-4 flex items-center gap-2"><Award size={16} /> Certifications</h2>
            <div className="space-y-3">
              {certificates.map(cert => (
                <div key={cert.id} className="bg-zinc-800/40 rounded-lg p-3">
                  <p className="text-sm font-medium text-white">{cert.name}</p>
                  <p className="text-xs text-zinc-400">{cert.issuer} · {cert.year}</p>
                  {cert.url && (
                    <a href={cert.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 mt-1 transition">
                      <ExternalLink size={10} /> View
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="text-center pb-4">
        <Link href={`/profile/${user.id}`} className="text-sm text-indigo-400 hover:text-indigo-300 transition">
          View public profile →
        </Link>
      </div>
    </div>
  )
}
