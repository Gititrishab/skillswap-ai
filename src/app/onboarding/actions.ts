'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function completeOnboarding(formData: FormData) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) return redirect('/login')

  const category = formData.get('category') as string
  const role = formData.get('role') as string

  if (!category || !role) {
    redirect(`/onboarding?error=${encodeURIComponent('Please select a path and role')}`)
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      primary_category: category,
      user_role: role,
    })
    .eq('id', session.user.id)

  if (error) {
    console.error('Error updating onboarding:', error)
    redirect(`/onboarding?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}
