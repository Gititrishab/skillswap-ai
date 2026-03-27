'use client'

import { useChat } from '@ai-sdk/react'
import type { UIMessage } from 'ai'
import { useState, useEffect, useRef } from 'react'
import { saveFullProfile, saveSkills } from '@/app/(app)/dashboard/actions'
import { TextStreamChatTransport } from 'ai'
import { X, Send, Briefcase, GraduationCap, Award, User, Sparkles } from 'lucide-react'

function getTextContent(message: UIMessage): string {
  if (!message.parts) return ''
  return message.parts
    .filter((p) => p.type === 'text')
    .map((p) => ('text' in p ? (p as { type: 'text'; text: string }).text : ''))
    .join('')
}

type SavedData = {
  headline?: string
  bio?: string
  skills: string[]
  experienceCount: number
  educationCount: number
  certificateCount: number
}

interface SkillInterviewProps {
  onClose: () => void
}

export function SkillInterview({ onClose }: SkillInterviewProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [input, setInput] = useState('')
  const [done, setDone] = useState(false)
  const [savedData, setSavedData] = useState<SavedData | null>(null)

  const { messages, sendMessage, status } = useChat({
    transport: new TextStreamChatTransport({ api: '/api/chat' }),
    onFinish: async ({ message }) => {
      try {
        let content = getTextContent(message).trim()

        // Strip markdown code blocks if present
        if (content.startsWith('```json')) {
          content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
        }
        if (content.startsWith('```')) {
          content = content.replace(/```\n?/g, '').trim()
        }

        const parsed = JSON.parse(content)

        // Check if it's the new structured format
        if (parsed && typeof parsed === 'object' && parsed.skills && Array.isArray(parsed.skills)) {
          await saveFullProfile(parsed)
          setSavedData({
            headline: parsed.headline,
            bio: parsed.bio,
            skills: parsed.skills,
            experienceCount: parsed.experience?.length ?? 0,
            educationCount: parsed.education?.length ?? 0,
            certificateCount: parsed.certificates?.length ?? 0,
          })
          setDone(true)
        }
        // Legacy: plain skills array
        else if (Array.isArray(parsed) && parsed.length > 0) {
          await saveSkills(parsed)
          setSavedData({
            skills: parsed,
            experienceCount: 0,
            educationCount: 0,
            certificateCount: 0,
          })
          setDone(true)
        }
      } catch {
        // Not a final JSON response, continue chat
      }
    },
  })

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    inputRef.current?.focus()
  }, [messages])

  const isStreaming = status === 'streaming' || status === 'submitted'

  const submitForm = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isStreaming) return
    sendMessage({ text: input.trim() })
    setInput('')
  }

  // Success screen
  if (done && savedData) {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-8 max-w-md w-full shadow-2xl animate-fade-in">
          {/* Success icon */}
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-5 text-3xl">
            ✓
          </div>
          <h2 className="text-xl font-bold text-white text-center mb-1">Profile Built! 🎉</h2>
          <p className="text-zinc-400 text-sm text-center mb-6">
            Your AI Talent Scout has populated your entire profile.
          </p>

          {/* Summary */}
          <div className="space-y-3 mb-6">
            {savedData.headline && (
              <div className="bg-zinc-800/60 border border-zinc-700 rounded-xl p-3 flex items-start gap-3">
                <User size={16} className="text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-zinc-500 font-medium">Headline</p>
                  <p className="text-sm text-white">{savedData.headline}</p>
                </div>
              </div>
            )}

            <div className="bg-zinc-800/60 border border-zinc-700 rounded-xl p-3 flex items-start gap-3">
              <Sparkles size={16} className="text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-zinc-500 font-medium">Skills Added</p>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {savedData.skills.map((skill, i) => (
                    <span key={i} className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 text-xs rounded-lg border border-indigo-500/20">
                      {skill.split(' — ')[0]}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-2">
              {savedData.experienceCount > 0 && (
                <div className="bg-zinc-800/60 border border-zinc-700 rounded-lg p-2.5 text-center">
                  <Briefcase size={14} className="text-indigo-400 mx-auto mb-1" />
                  <p className="text-lg font-bold text-white">{savedData.experienceCount}</p>
                  <p className="text-[10px] text-zinc-500">Experience</p>
                </div>
              )}
              {savedData.educationCount > 0 && (
                <div className="bg-zinc-800/60 border border-zinc-700 rounded-lg p-2.5 text-center">
                  <GraduationCap size={14} className="text-emerald-400 mx-auto mb-1" />
                  <p className="text-lg font-bold text-white">{savedData.educationCount}</p>
                  <p className="text-[10px] text-zinc-500">Education</p>
                </div>
              )}
              {savedData.certificateCount > 0 && (
                <div className="bg-zinc-800/60 border border-zinc-700 rounded-lg p-2.5 text-center">
                  <Award size={14} className="text-amber-400 mx-auto mb-1" />
                  <p className="text-lg font-bold text-white">{savedData.certificateCount}</p>
                  <p className="text-[10px] text-zinc-500">Certificates</p>
                </div>
              )}
            </div>

            {savedData.bio && (
              <div className="bg-zinc-800/60 border border-zinc-700 rounded-xl p-3">
                <p className="text-xs text-zinc-500 font-medium mb-1">Bio</p>
                <p className="text-xs text-zinc-300 leading-relaxed">{savedData.bio}</p>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <a
              href="/profile"
              className="flex-1 px-4 py-2.5 border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white rounded-lg font-medium text-sm text-center transition"
            >
              View Profile
            </a>
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium text-sm transition"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-lg flex flex-col shadow-2xl h-[650px] max-h-[90vh]">

        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-sm">✦</div>
            <div>
              <h2 className="font-bold text-white text-sm">AI Talent Scout</h2>
              <p className="text-zinc-500 text-xs">Full profile interview · Powered by Gemini</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition"
          >
            <X size={16} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Initial greeting */}
          <div className="flex justify-start">
            <div className="max-w-[85%] p-3.5 rounded-2xl rounded-tl-none bg-zinc-800 border border-zinc-700 text-zinc-100 text-sm leading-relaxed">
              👋 Hi! I&apos;m your AI Talent Scout. I&apos;ll interview you to build your complete professional profile — skills, experience, education, and more. It&apos;ll only take a few minutes. Let&apos;s start — what&apos;s your name and what do you do?
            </div>
          </div>

          {messages.map((m: UIMessage) =>
            m.role !== 'system' && (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'bg-zinc-800 border border-zinc-700 text-zinc-100 rounded-tl-none'
                  }`}
                >
                  {getTextContent(m)}
                </div>
              </div>
            )
          )}

          {isStreaming && (
            <div className="flex justify-start">
              <div className="p-3.5 rounded-2xl rounded-tl-none bg-zinc-800 border border-zinc-700">
                <div className="flex gap-1.5 items-center">
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={submitForm} className="p-4 border-t border-zinc-800">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              className="flex-1 bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-zinc-500 outline-none focus:ring-2 focus:ring-indigo-500 transition"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your answer..."
              disabled={isStreaming}
            />
            <button
              type="submit"
              disabled={!input.trim() || isStreaming}
              className="w-10 h-10 flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition"
            >
              <Send size={15} />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
