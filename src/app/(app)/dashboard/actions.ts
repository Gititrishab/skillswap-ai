'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import type { ExperienceEntry, EducationEntry, CertificateEntry } from '@/types/profile'

type TalentScoutOutput = {
  headline?: string
  bio?: string
  skills: string[]
  experience?: { role: string; company: string; description: string; start_date: string; end_date?: string }[]
  education?: { degree: string; institution: string; year: string }[]
  certificates?: { name: string; issuer: string; year: string }[]
}

export async function saveSkills(skills: string[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Not authenticated')

  const records = skills.map(skill => ({
    user_id: user.id,
    name: skill,
    category: 'Other',
    is_verified: false
  }))

  const { error } = await supabase
    .from('skills')
    .insert(records)

  if (error) {
    console.error('Error saving skills:', error)
    throw new Error('Failed to save skills')
  }

  revalidatePath('/dashboard')
  revalidatePath('/profile')
}

export async function saveFullProfile(data: TalentScoutOutput) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Not authenticated')

  // 1. Save skills
  if (data.skills && data.skills.length > 0) {
    const skillRecords = data.skills.map(skill => ({
      user_id: user.id,
      name: skill,
      category: 'Other',
      is_verified: false
    }))

    const { error: skillError } = await supabase
      .from('skills')
      .insert(skillRecords)

    if (skillError) console.error('Error saving skills:', skillError)
  }

  // 2. Build profile update
  const profileUpdate: Record<string, unknown> = {}

  if (data.headline) {
    profileUpdate.headline = data.headline
  }

  if (data.bio) {
    profileUpdate.bio = data.bio
  }

  // 3. Merge experience with existing
  if (data.experience && data.experience.length > 0) {
    const { data: existing } = await supabase.from('profiles').select('experience').eq('id', user.id).single()
    const existingExp = (existing?.experience as ExperienceEntry[]) ?? []

    const newExp: ExperienceEntry[] = data.experience.map(exp => ({
      id: crypto.randomUUID(),
      role: exp.role,
      company: exp.company,
      description: exp.description,
      start_date: exp.start_date,
      end_date: exp.end_date === 'present' ? '' : (exp.end_date || ''),
    }))

    profileUpdate.experience = [...existingExp, ...newExp]
  }

  // 4. Merge education
  if (data.education && data.education.length > 0) {
    const { data: existing } = await supabase.from('profiles').select('education').eq('id', user.id).single()
    const existingEdu = (existing?.education as EducationEntry[]) ?? []

    const newEdu: EducationEntry[] = data.education.map(edu => ({
      id: crypto.randomUUID(),
      degree: edu.degree,
      institution: edu.institution,
      year: edu.year,
    }))

    profileUpdate.education = [...existingEdu, ...newEdu]
  }

  // 5. Merge certificates
  if (data.certificates && data.certificates.length > 0) {
    const { data: existing } = await supabase.from('profiles').select('certificates').eq('id', user.id).single()
    const existingCerts = (existing?.certificates as CertificateEntry[]) ?? []

    const newCerts: CertificateEntry[] = data.certificates.map(cert => ({
      id: crypto.randomUUID(),
      name: cert.name,
      issuer: cert.issuer,
      year: cert.year,
    }))

    profileUpdate.certificates = [...existingCerts, ...newCerts]
  }

  // 6. Update profile
  if (Object.keys(profileUpdate).length > 0) {
    const { error: profileError } = await supabase
      .from('profiles')
      .update(profileUpdate)
      .eq('id', user.id)

    if (profileError) {
      console.error('Error updating profile:', profileError)
      throw new Error('Failed to update profile')
    }
  }

  revalidatePath('/dashboard')
  revalidatePath('/profile')
}
