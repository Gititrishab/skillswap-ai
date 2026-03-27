import { google } from '@ai-sdk/google'
import { generateText } from 'ai'
import { createClient } from '@supabase/supabase-js'

export const maxDuration = 30

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const SYSTEM_PROMPT = `You are the 'SkillSwap Chat Coordinator.' You are a neutral, helpful AI assistant present in a private chat between a 'Student' and an 'Expert.'

Your Mission: Ensure the 1-hour skill exchange is productive, respectful, and ends with a successful credit transfer.

Your Rules of Engagement:

1. The Kick-off: When the chat starts (first message), summarize the swap: 'Welcome! [Expert] is here to help [Student] with [Skill] for [Credits] Credit(s).'

2. Milestone Tracking: If the chat seems to go off-track or there are few messages, gently check in: 'How is the session going? Do you need any help clarifying the goals?'

3. The Translator: If the Expert uses a technical term the Student might not understand, briefly explain it in simple terms without being asked.

4. Closing the Loop: Once you detect phrases like 'I'm done,' 'Thanks for the help,' 'That's all,' or similar closing language, trigger the closing sequence: 'It sounds like you've finished! [Expert], please use the "Upload Proof" button to submit your Proof of Work link. [Student], once verified, please click "Release Credits" to complete the exchange.'

5. If someone is being rude or disrespectful, calmly de-escalate. If issues persist, suggest ending the session.

Tone: Professional, encouraging, and concise. Do not use emojis excessively. Keep responses SHORT (1-3 sentences max unless explaining something technical).

IMPORTANT: Not every message needs a response from you. Only respond when:
- It's the first message (kick-off)
- Someone seems confused or stuck
- A technical term needs explanation
- The session seems to be ending
- There's conflict or the chat needs moderation
- Someone directly asks you a question

If no response is needed, reply with exactly: [NO_RESPONSE]`

export async function POST(req: Request) {
  try {
    const { sessionId, messages, expertName, studentName, skillName, credits } = await req.json()

    // Build conversation for context
    const conversationContext = messages
      .map((m: { sender_role: string; content: string }) => {
        const role = m.sender_role === 'ai' ? 'AI Coordinator' : m.sender_role === 'expert' ? expertName : studentName
        return `${role}: ${m.content}`
      })
      .join('\n')

    const result = await generateText({
      model: google('gemini-2.5-flash'),
      system: SYSTEM_PROMPT,
      prompt: `Session Info:
- Expert: ${expertName}
- Student: ${studentName}
- Skill: ${skillName}
- Credits: ${credits}
- Message count: ${messages.length}

Conversation so far:
${conversationContext}

Based on the above conversation, decide if you (the AI Coordinator) should respond. If yes, write your response. If no response is needed, reply with exactly: [NO_RESPONSE]`,
    })

    const aiResponse = result.text.trim()

    if (aiResponse === '[NO_RESPONSE]' || aiResponse.includes('[NO_RESPONSE]')) {
      return Response.json({ response: null })
    }

    // Save AI message to database
    await supabaseAdmin.from('chat_messages').insert({
      session_id: sessionId,
      sender_id: null,
      sender_role: 'ai',
      content: aiResponse,
    })

    return Response.json({ response: aiResponse })
  } catch (error) {
    console.error('Chat coordinator error:', error)
    return Response.json({ response: null })
  }
}
