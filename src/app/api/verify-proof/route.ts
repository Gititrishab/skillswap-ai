import { google } from '@ai-sdk/google'
import { generateText } from 'ai'
import { createClient } from '@/utils/supabase/server'

export const maxDuration = 30

const ESCROW_PROMPT = `You are the SkillSwap Escrow Agent.

Your job is to verify that an expert has delivered legitimate work for a skill swap session.

You will be given:
1. The original task/skill description (what the student asked for)
2. A proof link submitted by the expert

Your evaluation criteria:
- Does the proof link look like a legitimate resource, project, document, or demonstration?
- Does it appear to be related to the original task/skill description?
- Is it a real URL (GitHub, Google Drive, Loom, YouTube, Notion, portfolio site, etc.)?

Rules:
- If the link looks like a legitimate resource or project related to the task, output exactly: VERIFIED
- If it looks like spam, is clearly unrelated, is gibberish, or is empty, output exactly: REJECTED
- After VERIFIED or REJECTED, add a brief one-sentence explanation on a new line.

Output format (exactly):
VERIFIED
Brief explanation of why.

OR

REJECTED
Brief explanation of why.`

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return Response.json({ error: 'Not authenticated' }, { status: 401 })

    const { sessionId, proofLink } = await req.json()

    // Get session
    const { data: session } = await supabase
      .from('chat_sessions')
      .select('*, student:profiles!student_id(full_name, time_balance), expert:profiles!expert_id(full_name, time_balance)')
      .eq('id', sessionId)
      .single()

    if (!session) return Response.json({ error: 'Session not found' }, { status: 404 })
    if (session.status !== 'active') return Response.json({ error: 'Session not active' }, { status: 400 })
    if (session.expert_id !== user.id) return Response.json({ error: 'Only expert can submit proof' }, { status: 403 })

    // Save proof link
    await supabase.from('chat_sessions').update({ proof_link: proofLink }).eq('id', sessionId)

    // AI Verification
    const result = await generateText({
      model: google('gemini-2.5-flash'),
      system: ESCROW_PROMPT,
      prompt: `Original task/skill description: "${session.skill_name}"
Proof link submitted by expert: "${proofLink}"

Evaluate this proof and respond with VERIFIED or REJECTED.`,
    })

    const aiResponse = result.text.trim()
    const isVerified = aiResponse.startsWith('VERIFIED')
    const explanation = aiResponse.split('\n').slice(1).join(' ').trim()

    // Post AI verdict to chat
    await supabase.from('chat_messages').insert({
      session_id: sessionId,
      sender_id: null,
      sender_role: 'ai',
      content: isVerified
        ? `🔒 Escrow Agent: VERIFIED ✅\n${explanation}\n\nCredits are being transferred...`
        : `🔒 Escrow Agent: REJECTED ❌\n${explanation}\n\nPlease submit a valid proof link.`,
    })

    if (isVerified) {
      // Transfer credits
      const studentProfile = session.student as { full_name: string; time_balance: string }
      const expertProfile = session.expert as { full_name: string; time_balance: string }

      const studentBalance = parseFloat(studentProfile.time_balance)
      const expertBalance = parseFloat(expertProfile.time_balance)
      const credits = parseFloat(session.credits)

      const newStudentBalance = studentBalance - credits
      const newExpertBalance = expertBalance + credits

      await supabase.from('profiles').update({ time_balance: newStudentBalance }).eq('id', session.student_id)
      await supabase.from('profiles').update({ time_balance: newExpertBalance }).eq('id', session.expert_id)

      // Mark session complete
      await supabase.from('chat_sessions').update({ status: 'completed' }).eq('id', sessionId)

      // Update linked task
      if (session.task_id) {
        await supabase.from('tasks').update({ status: 'completed' }).eq('id', session.task_id)
      }

      // Record transaction
      await supabase.from('transactions').insert({
        sender_id: session.student_id,
        receiver_id: session.expert_id,
        amount: credits,
        status: 'completed',
        task_description: `Verified swap: ${session.skill_name}`,
      })

      // Post success message
      await supabase.from('chat_messages').insert({
        session_id: sessionId,
        sender_id: null,
        sender_role: 'ai',
        content: `🎉 Transfer Complete!\n\n${expertProfile.full_name}: ${expertBalance.toFixed(1)} → ${newExpertBalance.toFixed(1)} hr (+${credits.toFixed(1)})\n${studentProfile.full_name}: ${studentBalance.toFixed(1)} → ${newStudentBalance.toFixed(1)} hr (-${credits.toFixed(1)})\n\nThank you both for a great session!`,
      })

      // Post "Add to Profile" prompt
      await supabase.from('chat_messages').insert({
        session_id: sessionId,
        sender_id: null,
        sender_role: 'ai',
        content: `📋 Would you like to add this completed project to your Profile Experience? Click the "Add to Experience" button below to automatically save this swap to your professional profile. It's a great way to showcase your work!`,
      })

      return Response.json({
        status: 'VERIFIED',
        explanation,
        credits,
        expertOldBalance: expertBalance,
        expertNewBalance: newExpertBalance,
        studentOldBalance: studentBalance,
        studentNewBalance: newStudentBalance,
        expertName: expertProfile.full_name,
        studentName: studentProfile.full_name,
      })
    }

    return Response.json({ status: 'REJECTED', explanation })
  } catch (error) {
    console.error('Verify proof error:', error)
    return Response.json({ error: 'Verification failed' }, { status: 500 })
  }
}
