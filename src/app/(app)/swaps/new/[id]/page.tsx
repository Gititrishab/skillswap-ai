import { createClient } from '@/utils/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { createSwapRequest } from '@/app/actions/swaps'
import { Star, Shield, Clock, Send } from 'lucide-react'

export default async function NewSwapPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id: expertId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return redirect('/login')

  // Fetch expert profile
  const { data: expert } = await supabase
    .from('profiles')
    .select('full_name, bio, time_balance, primary_category')
    .eq('id', expertId)
    .single()

  if (!expert) return notFound()

  // Fetch current user balance
  const { data: currentUser } = await supabase
    .from('profiles')
    .select('time_balance')
    .eq('id', user.id)
    .single()

  const hasBalance = parseFloat(currentUser?.time_balance || '0') >= 1.0

  return (
    <div className="max-w-2xl mx-auto py-12 px-6">
      <div className="mb-8 flex items-center gap-4">
        <div className="w-16 h-16 bg-zinc-900 border border-zinc-800 rounded-3xl flex items-center justify-center text-3xl font-bold bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
          {expert.full_name?.[0]?.toUpperCase()}
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-white">Hire {expert.full_name}</h1>
          <p className="text-zinc-500">1:1 Focused Swap Session</p>
        </div>
      </div>

      <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 shadow-2xl">
        <form action={createSwapRequest} className="space-y-8">
          <input type="hidden" name="expert_id" value={expertId} />
          <input type="hidden" name="skill_name" value={expert.primary_category || 'Swap Session'} />

          {/* Goal Input */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" /> Goal: What do you want to achieve in 1 hour?
            </label>
            <textarea
              name="goal"
              required
              rows={4}
              placeholder="e.g. I want to build a basic React app using Hooks and understand how state works..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-5 text-zinc-200 placeholder:text-zinc-600 focus:ring-2 focus:ring-indigo-500 outline-none transition"
            />
          </div>

          {/* Escrow Notice */}
          <div className={`p-4 rounded-2xl border flex items-start gap-3 ${
            hasBalance ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-300' : 'bg-red-500/5 border-red-500/10 text-red-300'
          }`}>
            {hasBalance ? <Shield className="w-5 h-5 mt-0.5" /> : <Shield className="w-5 h-5 mt-0.5 text-red-500" />}
            <div className="text-sm">
              <p className="font-bold uppercase tracking-wide">Credit Lock Policy</p>
              <p className="text-zinc-400 mt-1">
                {hasBalance 
                  ? "1.0 Credit will be held in escrow upon request. It will only be paid to the expert after the session is complete."
                  : "You need at least 1.0 credit to start a swap. Please earn or top up credits first."}
              </p>
            </div>
          </div>

          {!hasBalance && (
            <div className="p-4 bg-red-900/20 border border-red-900/30 rounded-2xl text-red-200 text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 shrink-0" />
              Your balance is {parseFloat(currentUser?.time_balance || '0').toFixed(1)} hr. Earn another 1.0 hr first.
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!hasBalance}
            className={`w-full py-5 rounded-2xl font-black text-lg transition-all transform active:scale-95 flex items-center justify-center gap-3 shadow-xl ${
              hasBalance 
              ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-900/30' 
              : 'bg-zinc-800 text-zinc-600 cursor-not-allowed border border-zinc-700'
            }`}
          >
            <Send className="w-5 h-5" /> Send Swap Request
          </button>
        </form>
      </div>

      <p className="mt-8 text-center text-sm text-zinc-600">
        Experts usually reply within 24 hours. You can track your requests in the Dashboard.
      </p>
    </div>
  )
}
