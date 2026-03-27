import { createClient } from '@/utils/supabase/server'
import type { ExperienceEntry } from '@/types/profile'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return Response.json({ error: 'Not authenticated' }, { status: 401 })

    const { sessionId } = await req.json()

    // Get session details
    const { data: session } = await supabase
      .from('chat_sessions')
      .select('*, student:profiles!student_id(full_name), expert:profiles!expert_id(full_name)')
      .eq('id', sessionId)
      .single()

    if (!session) return Response.json({ error: 'Session not found' }, { status: 404 })

    // Verify user is a participant
    const isExpert = session.expert_id === user.id
    const isStudent = session.student_id === user.id
    if (!isExpert && !isStudent) return Response.json({ error: 'Not a participant' }, { status: 403 })

    const expertName = (session.expert as { full_name: string })?.full_name || 'Expert'
    const studentName = (session.student as { full_name: string })?.full_name || 'Student'

    // Build experience entry based on role
    const now = new Date()
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

    let newExp: ExperienceEntry

    if (isExpert) {
      newExp = {
        id: crypto.randomUUID(),
        role: `${session.skill_name} Expert`,
        company: `SkillSwap — Session with ${studentName}`,
        description: `Provided ${session.skill_name} expertise in a 1-on-1 skill exchange session. Delivered verified work and earned ${session.credits} time credit(s).`,
        proof_link: session.proof_link || '',
        start_date: dateStr,
        end_date: dateStr,
      }
    } else {
      newExp = {
        id: crypto.randomUUID(),
        role: `${session.skill_name} Learner`,
        company: `SkillSwap — Session with ${expertName}`,
        description: `Completed a skill exchange session learning ${session.skill_name} from ${expertName}. Invested ${session.credits} time credit(s) in professional development.`,
        proof_link: session.proof_link || '',
        start_date: dateStr,
        end_date: dateStr,
      }
    }

    // Get existing experience and append
    const { data: profile } = await supabase
      .from('profiles')
      .select('experience')
      .eq('id', user.id)
      .single()

    const existingExp = (profile?.experience as ExperienceEntry[]) ?? []

    const { error } = await supabase
      .from('profiles')
      .update({ experience: [...existingExp, newExp] })
      .eq('id', user.id)

    if (error) return Response.json({ error: error.message }, { status: 500 })

    return Response.json({ success: true, experience: newExp })
  } catch (error) {
    console.error('Add experience error:', error)
    return Response.json({ error: 'Failed to add experience' }, { status: 500 })
  }
}
