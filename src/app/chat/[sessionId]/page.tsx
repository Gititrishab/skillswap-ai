import { createClient } from '@/utils/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { ChatRoom } from '@/components/ChatRoom'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function ChatPage({
  params,
}: {
  params: Promise<{ sessionId: string }>
}) {
  const { sessionId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  // Get session with participant names
  const { data: session } = await supabase
    .from('chat_sessions')
    .select('*, student:profiles!student_id(full_name), expert:profiles!expert_id(full_name)')
    .eq('id', sessionId)
    .single()

  if (!session) return notFound()

  // Verify participant
  if (session.student_id !== user.id && session.expert_id !== user.id) {
    return redirect('/dashboard')
  }

  // Get existing messages
  const { data: messages } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true })

  const expertName = (session.expert as { full_name: string })?.full_name || 'Expert'
  const studentName = (session.student as { full_name: string })?.full_name || 'Student'

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Mini nav */}
      <div className="border-b border-zinc-800/60 px-4 py-2 flex items-center gap-3 bg-zinc-950 shrink-0">
        <Link href="/dashboard" className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition">
          <ArrowLeft size={14} /> Back
        </Link>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded flex items-center justify-center text-[9px] font-bold text-white">S</div>
          <span className="text-xs text-zinc-400">SkillSwap Chat</span>
        </div>
      </div>

      <ChatRoom
        session={{
          id: session.id,
          student_id: session.student_id,
          expert_id: session.expert_id,
          skill_name: session.skill_name,
          credits: session.credits,
          status: session.status,
          proof_link: session.proof_link,
        }}
        currentUserId={user.id}
        expertName={expertName}
        studentName={studentName}
        initialMessages={messages ?? []}
      />
    </div>
  )
}
