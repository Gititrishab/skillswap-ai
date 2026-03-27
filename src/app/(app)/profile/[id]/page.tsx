import { createClient } from '@/utils/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { Shield, ExternalLink, Briefcase, GraduationCap, Award, MessageCircle } from 'lucide-react'
import { ProfileHero } from '@/components/ProfileHero'
import type { ExperienceEntry, EducationEntry, CertificateEntry, SocialLinks } from '@/types/profile'

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  // getSession() reads from the cookie — no network round-trip.
  // Safe here because middleware already validates the JWT on every request.
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return redirect('/login')
  if (session.user.id === id) return redirect('/profile')

  // Run both DB queries concurrently instead of one-after-the-other
  const [{ data: rawProfile }, { data: skills }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', id).single(),
    supabase.from('skills').select('*').eq('user_id', id),
  ])

  if (!rawProfile) return notFound()

  const experience = (rawProfile.experience as ExperienceEntry[]) ?? []
  const education = (rawProfile.education as EducationEntry[]) ?? []
  const certificates = (rawProfile.certificates as CertificateEntry[]) ?? []
  const socialLinks = (rawProfile.social_links as SocialLinks) ?? {}
  const balance = parseFloat(rawProfile.time_balance ?? '0').toFixed(1)

  const verifiedSkills = skills?.filter(s => s.is_verified) ?? []
  const unverifiedSkills = skills?.filter(s => !s.is_verified) ?? []

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Hero — read only */}
      <ProfileHero
        userId={id}
        fullName={rawProfile.full_name || 'User'}
        headline={rawProfile.headline || null}
        email=""
        bio={rawProfile.bio || null}
        avatarUrl={rawProfile.avatar_url || null}
        coverUrl={rawProfile.cover_url || null}
        balance={balance}
        socialLinks={socialLinks}
        isOwnProfile={false}
      >
        <Link href={`/swaps/new/${id}`} className="flex items-center gap-1.5 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-900/20 transition transform active:scale-95">
          <MessageCircle size={14} /> Hire Expert
        </Link>
      </ProfileHero>

      {/* Skills */}
      {(skills?.length ?? 0) > 0 && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-base font-semibold mb-4 flex items-center gap-2"><Shield size={16} /> Skills</h2>
          <div className="flex flex-wrap gap-2">
            {verifiedSkills.map(skill => (
              <div key={skill.id} className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 border border-amber-500/25 rounded-lg">
                <div className="w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center">
                  <Shield size={8} className="text-zinc-900" />
                </div>
                <span className="text-sm font-medium text-amber-200">{skill.name.split(' — ')[0]}</span>
              </div>
            ))}
            {unverifiedSkills.map(skill => (
              <div key={skill.id} className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 rounded-lg">
                <span className="text-sm text-zinc-300">{skill.name.split(' — ')[0]}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Experience */}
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

      {/* Education & Certs */}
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
    </div>
  )
}
