import { google } from '@ai-sdk/google'
import { generateText } from 'ai'

export const maxDuration = 30

export async function POST(req: Request) {
  try {
    const { text, type } = await req.json()

    const prompts: Record<string, string> = {
      experience: `You are a professional profile writer. Take this raw experience description and rewrite it into a polished, high-impact professional summary. Use strong action verbs, quantify impact where possible, and make it sound impressive yet authentic. Keep it concise (2-3 sentences max).

Raw text: "${text}"

Output ONLY the polished text, no quotes or labels.`,
      bio: `You are a professional profile writer. Take this raw bio and rewrite it into a compelling, professional personal summary suitable for a professional networking profile. Make it engaging, concise (3-4 sentences), and highlight the person's value proposition.

Raw text: "${text}"

Output ONLY the polished text, no quotes or labels.`,
      headline: `You are a professional profile writer. Take this raw headline and rewrite it into a punchy, attention-grabbing professional headline (10 words max). Think LinkedIn headline style.

Raw text: "${text}"

Output ONLY the polished headline, no quotes or labels.`,
    }

    const result = await generateText({
      model: google('gemini-2.5-flash'),
      prompt: prompts[type] || prompts.experience,
    })

    return Response.json({ polished: result.text.trim() })
  } catch (error) {
    console.error('Magic polish error:', error)
    return Response.json({ error: 'AI polish failed' }, { status: 500 })
  }
}
