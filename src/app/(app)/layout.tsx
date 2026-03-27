import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import NotificationBar from '@/components/NotificationBar'
import { NotificationProvider } from '@/context/NotificationContext'

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) return redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('primary_category')
    .eq('id', session.user.id)
    .maybeSingle()

  if (!profile?.primary_category) {
    redirect('/onboarding')
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <NotificationProvider userId={session.user.id}>
        <Navbar email={session.user.email ?? ''} userId={session.user.id} />
        <main className="max-w-6xl mx-auto px-6 py-8">
          {children}
        </main>
        <NotificationBar userId={session.user.id} />
      </NotificationProvider>
    </div>
  )
}
