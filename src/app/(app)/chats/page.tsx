import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { MessageCircle, ArrowRight, Briefcase, Users, Sparkles } from 'lucide-react'

export default async function ChatsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  const { data: activeSessions } = await supabase
    .from('chat_sessions')
    .select('*, student:profiles!student_id(full_name), expert:profiles!expert_id(full_name)')
    .eq('status', 'active')
    .or(`student_id.eq.${user.id},expert_id.eq.${user.id}`)
    .order('created_at', { ascending: false })

  const { data: completedSessions } = await supabase
    .from('chat_sessions')
    .select('*, student:profiles!student_id(full_name), expert:profiles!expert_id(full_name)')
    .eq('status', 'completed')
    .or(`student_id.eq.${user.id},expert_id.eq.${user.id}`)
    .order('created_at', { ascending: false })
    .limit(10)

  const hasChats = (activeSessions && activeSessions.length > 0) || (completedSessions && completedSessions.length > 0)

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><MessageCircle size={22} /> Chat Coordinator</h1>
        <p className="text-zinc-400 text-sm mt-1">Your AI-moderated sessions with experts and students.</p>
      </div>

      {/* Active Chats */}
      {activeSessions && activeSessions.length > 0 && (
        <div>
          <h2 className="text-base font-semibold mb-3 text-emerald-400 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Active Sessions
          </h2>
          <div className="space-y-3">
            {activeSessions.map(cs => {
              const isExpert = cs.expert_id === user.id
              const otherName = isExpert
                ? (cs.student as { full_name: string })?.full_name
                : (cs.expert as { full_name: string })?.full_name
              return (
                <Link
                  key={cs.id}
                  href={`/chat/${cs.id}`}
                  className="group flex items-center gap-4 p-4 bg-zinc-900 border border-zinc-800 rounded-xl hover:border-indigo-500/40 hover:bg-zinc-800/80 transition"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0">
                    {otherName?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">Chat with {otherName}</p>
                    <p className="text-xs text-zinc-500">{cs.skill_name} · {cs.credits} credit(s) · {isExpert ? 'You are the Expert' : 'You are the Student'}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 text-xs rounded-full font-medium">Active</span>
                    <ArrowRight size={14} className="text-zinc-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition" />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* Completed Chats */}
      {completedSessions && completedSessions.length > 0 && (
        <div>
          <h2 className="text-base font-semibold mb-3 text-zinc-400">Completed Sessions</h2>
          <div className="space-y-2">
            {completedSessions.map(cs => {
              const isExpert = cs.expert_id === user.id
              const otherName = isExpert
                ? (cs.student as { full_name: string })?.full_name
                : (cs.expert as { full_name: string })?.full_name
              return (
                <Link
                  key={cs.id}
                  href={`/chat/${cs.id}`}
                  className="flex items-center gap-3 p-3 bg-zinc-900/50 border border-zinc-800/60 rounded-xl hover:bg-zinc-800/50 transition"
                >
                  <div className="w-8 h-8 bg-zinc-800 rounded-lg flex items-center justify-center text-xs font-bold text-zinc-400 shrink-0">
                    {otherName?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-zinc-300 truncate">{otherName} — {cs.skill_name}</p>
                    <p className="text-xs text-zinc-600">{cs.credits} credit(s) · {new Date(cs.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className="px-2 py-0.5 bg-zinc-800 text-zinc-500 text-xs rounded-full">Done</span>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!hasChats && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center">
          <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <MessageCircle size={28} className="text-indigo-400" />
          </div>
          <h2 className="text-lg font-semibold text-white mb-2">No chats yet</h2>
          <p className="text-sm text-zinc-400 max-w-sm mx-auto mb-8">
            Chat sessions start automatically when a task is accepted. Here&apos;s how to get started:
          </p>

          <div className="space-y-4 text-left max-w-sm mx-auto">
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 shrink-0 bg-indigo-500/15 rounded-lg flex items-center justify-center text-xs font-bold text-indigo-400">1</div>
              <div>
                <p className="text-sm font-medium text-white">Need help? Post a task</p>
                <p className="text-xs text-zinc-500">Go to the Task Marketplace, describe what you need, and set a credit reward.</p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 shrink-0 bg-indigo-500/15 rounded-lg flex items-center justify-center text-xs font-bold text-indigo-400">2</div>
              <div>
                <p className="text-sm font-medium text-white">Want to earn? Accept a task</p>
                <p className="text-xs text-zinc-500">Browse available tasks and accept one that matches your skills.</p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 shrink-0 bg-indigo-500/15 rounded-lg flex items-center justify-center text-xs font-bold text-indigo-400">3</div>
              <div>
                <p className="text-sm font-medium text-white">Chat opens automatically</p>
                <p className="text-xs text-zinc-500">An AI-moderated chat room connects you with the other person. The AI Coordinator ensures a productive session.</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-8 justify-center">
            <Link
              href="/tasks"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition"
            >
              <Briefcase size={14} /> Browse Tasks
            </Link>
            <Link
              href="/experts"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-lg text-sm font-medium transition"
            >
              <Users size={14} /> Find Experts
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
