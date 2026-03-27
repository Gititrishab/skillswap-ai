'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import type { ExperienceEntry, EducationEntry, CertificateEntry, SocialLinks } from '@/types/profile'

export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const full_name = formData.get('full_name') as string
  const bio = formData.get('bio') as string
  const headline = formData.get('headline') as string

  const { error } = await supabase
    .from('profiles')
    .update({ full_name, bio, headline })
    .eq('id', user.id)

  if (error) throw new Error(error.message)
  revalidatePath('/profile')
  revalidatePath(`/profile/${user.id}`)
}

export async function updateExperience(experience: ExperienceEntry[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase
    .from('profiles')
    .update({ experience })
    .eq('id', user.id)

  if (error) throw new Error(error.message)
  revalidatePath('/profile')
  revalidatePath(`/profile/${user.id}`)
}

export async function updateEducation(education: EducationEntry[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase
    .from('profiles')
    .update({ education })
    .eq('id', user.id)

  if (error) throw new Error(error.message)
  revalidatePath('/profile')
  revalidatePath(`/profile/${user.id}`)
}

export async function updateCertificates(certificates: CertificateEntry[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase
    .from('profiles')
    .update({ certificates })
    .eq('id', user.id)

  if (error) throw new Error(error.message)
  revalidatePath('/profile')
  revalidatePath(`/profile/${user.id}`)
}

export async function updateSocialLinks(social_links: SocialLinks) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase
    .from('profiles')
    .update({ social_links })
    .eq('id', user.id)

  if (error) throw new Error(error.message)
  revalidatePath('/profile')
  revalidatePath(`/profile/${user.id}`)
}

export async function updateSkillVerification(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const skillId = formData.get('skill_id') as string
  const proof = formData.get('proof') as string

  const { error } = await supabase
    .from('skills')
    .update({ proof, is_verified: true })
    .eq('id', skillId)
    .eq('user_id', user.id)

  if (error) throw new Error(error.message)
  revalidatePath('/profile')
}

export async function deleteSkill(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const skillId = formData.get('skill_id') as string

  const { error } = await supabase
    .from('skills')
    .delete()
    .eq('id', skillId)
    .eq('user_id', user.id)

  if (error) throw new Error(error.message)
  revalidatePath('/profile')
  revalidatePath('/dashboard')
}
