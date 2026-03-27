import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import RoleSelectionForm from './RoleSelectionForm'

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) return redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('primary_category')
    .eq('id', session.user.id)
    .maybeSingle()

  if (profile?.primary_category) {
    redirect('/dashboard') // Already onboarded
  }

  const { error } = await searchParams

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl p-8 sm:p-12">
        <RoleSelectionForm error={error} />
      </div>
    </div>
  )
}
