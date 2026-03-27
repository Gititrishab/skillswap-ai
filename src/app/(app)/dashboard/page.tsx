import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Wallet, Star, Clock, ArrowRight, Activity, Users } from 'lucide-react'
import { TalentScoutButton } from '@/components/TalentScoutButton'
import DashboardTabs from '@/components/DashboardTabs'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const { data: skills } = await supabase.from('skills').select('*').eq('user_id', user.id)
  const { count: skillCount } = await supabase.from('skills').select('*', { count: 'exact', head: true }).eq('user_id', user.id)

  // Incoming swap requests (as expert)
  const { data: incomingSwaps } = await supabase
    .from('swaps')
    .select('*, learner:profiles!learner_id(full_name)')
    .eq('expert_id', user.id)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  // Active chat sessions
  const { data: chatSessions } = await supabase
    .from('chat_sessions')
    .select('*, student:profiles!student_id(full_name), expert:profiles!expert_id(full_name)')
    .eq('status', 'active')
    .or(`student_id.eq.${user.id},expert_id.eq.${user.id}`)
  const { count: completedSwaps } = await supabase
    .from('swaps')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'completed')
    .or(`learner_id.eq.${user.id},expert_id.eq.${user.id}`)

  const balance = profile?.time_balance !== undefined ? parseFloat(profile.time_balance).toFixed(1) : '0.0'
  const firstName = profile?.full_name?.split(' ')[0] || 'there'

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-white mb-1">Hey, {firstName}! 👋</h1>
          <p className="text-zinc-500 font-medium">Your SkillSwap control center.</p>
        </div>
        <TalentScoutButton hasSkills={(skillCount ?? 0) > 0} />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link href="/transactions" className="transition transform hover:scale-[1.02]">
          <div className="bg-gradient-to-br from-indigo-600/20 to-purple-600/10 border border-indigo-500/20 rounded-3xl p-8 shadow-lg shadow-indigo-900/10 h-full">
            <div className="flex items-center justify-between mb-6">
              <span className="text-sm font-black uppercase tracking-widest text-indigo-400">Time Wallet</span>
              <div className="w-10 h-10 bg-indigo-500/10 rounded-2xl flex items-center justify-center"><Wallet size={18} className="text-indigo-400" /></div>
            </div>
            <div className="text-5xl font-black text-white tracking-tighter">{balance}<span className="text-lg text-indigo-400/60 font-medium ml-2">hr</span></div>
            <p className="text-xs text-indigo-300/40 mt-4 uppercase font-bold tracking-widest leading-relaxed">1 Credit = 1 Hour of Session</p>
          </div>
        </Link>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 hover:bg-zinc-900 border-dashed">
          <div className="flex items-center justify-between mb-6">
            <span className="text-sm font-black uppercase tracking-widest text-emerald-500">Skills Offered</span>
            <div className="w-10 h-10 bg-emerald-500/10 rounded-2xl flex items-center justify-center"><Star size={18} className="text-emerald-400" /></div>
          </div>
          <div className="text-5xl font-black text-white">{skillCount ?? 0}</div>
          <div className="mt-4 flex flex-wrap gap-1">
             {skills?.slice(0, 3).map(s => (
                <span key={s.id} className="px-2 py-0.5 bg-zinc-800 text-[10px] text-zinc-400 rounded-lg">{s.name}</span>
             ))}
             {(skillCount || 0) > 3 && <span className="text-[10px] text-zinc-600 self-center">+{(skillCount || 0) - 3} more</span>}
          </div>
        </div>
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8">
          <div className="flex items-center justify-between mb-6">
            <span className="text-sm font-black uppercase tracking-widest text-amber-500">Swaps Done</span>
            <div className="w-10 h-10 bg-amber-500/10 rounded-2xl flex items-center justify-center"><Activity size={18} className="text-amber-400" /></div>
          </div>
          <div className="text-5xl font-black text-white">{completedSwaps || 0}</div>
          <p className="text-xs text-zinc-600 mt-4 font-medium italic">{(completedSwaps || 0) > 0 ? 'Legendary!' : 'Complete your first swap to earn a badge!'}</p>
        </div>
      </div>

      {/* Main Tabs Interaction Area */}
      <DashboardTabs 
        incomingSwaps={incomingSwaps || []} 
        chatSessions={(chatSessions || []) as any} 
        userId={user.id} 
      />

      {/* Quick Access Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-8 border-t border-zinc-900">
        <Link href="/tasks" className="group p-8 bg-zinc-900 border border-zinc-800 rounded-3xl hover:border-emerald-500/30 hover:bg-zinc-800/80 transition-all shadow-xl">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-xl font-extrabold text-white mb-2">Browse Tasks</h3>
              <p className="text-sm text-zinc-500 leading-relaxed max-w-[200px]">Find tasks matching your expertise to earn more time credits.</p>
            </div>
            <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center shrink-0 border border-emerald-500/10 group-hover:scale-110 transition-transform"><Activity size={20} className="text-emerald-400" /></div>
          </div>
          <div className="flex items-center gap-1 text-sm text-emerald-400 font-black uppercase tracking-widest mt-6 group-hover:translate-x-2 transition-transform">Earn credits <ArrowRight size={14} /></div>
        </Link>
        <Link href="/experts" className="group p-8 bg-zinc-900 border border-zinc-800 rounded-3xl hover:border-amber-500/30 hover:bg-zinc-800/80 transition-all shadow-xl">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-xl font-extrabold text-white mb-2">Find Experts</h3>
              <p className="text-sm text-zinc-500 leading-relaxed max-w-[200px]">Spend your credits to hire specialists and learn brand new skills faster.</p>
            </div>
            <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center shrink-0 border border-amber-500/10 group-hover:scale-110 transition-transform"><Users size={20} className="text-amber-400" /></div>
          </div>
          <div className="flex items-center gap-1 text-sm text-amber-400 font-black uppercase tracking-widest mt-6 group-hover:translate-x-2 transition-transform">Hire now <ArrowRight size={14} /></div>
        </Link>
      </div>
    </div>
  )
}
