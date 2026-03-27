import { createClient } from '@/utils/supabase/server'

export async function POST(req: Request) {
  try {
    const { sessionId } = await req.json()
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return Response.json({ error: 'Not authenticated' }, { status: 401 })

    // Get session
    const { data: session } = await supabase
      .from('chat_sessions')
      .select('*')
      .eq('id', sessionId)
      .single()

    if (!session) return Response.json({ error: 'Session not found' }, { status: 404 })
    if (session.student_id !== user.id) return Response.json({ error: 'Only the student can release credits' }, { status: 403 })
    if (session.status !== 'active') return Response.json({ error: 'Session already completed' }, { status: 400 })

    // Transfer credits
    const { data: studentProfile } = await supabase.from('profiles').select('time_balance').eq('id', session.student_id).single()
    const { data: expertProfile } = await supabase.from('profiles').select('time_balance').eq('id', session.expert_id).single()

    if (!studentProfile || !expertProfile) return Response.json({ error: 'Profile not found' }, { status: 404 })

    const studentBalance = parseFloat(studentProfile.time_balance)
    if (studentBalance < session.credits) return Response.json({ error: 'Insufficient credits' }, { status: 400 })

    // Deduct from student, add to expert
    await supabase.from('profiles').update({ time_balance: studentBalance - session.credits }).eq('id', session.student_id)
    await supabase.from('profiles').update({ time_balance: parseFloat(expertProfile.time_balance) + session.credits }).eq('id', session.expert_id)

    // Mark session complete
    await supabase.from('chat_sessions').update({ status: 'completed' }).eq('id', sessionId)

    // Update linked task if exists
    if (session.task_id) {
      await supabase.from('tasks').update({ status: 'completed' }).eq('id', session.task_id)
    }

    // Record transaction
    await supabase.from('transactions').insert({
      sender_id: session.student_id,
      receiver_id: session.expert_id,
      amount: session.credits,
      status: 'completed',
      task_description: `Chat session: ${session.skill_name}`,
    })

    return Response.json({ success: true })
  } catch (error) {
    console.error('Release credits error:', error)
    return Response.json({ error: 'Internal error' }, { status: 500 })
  }
}
