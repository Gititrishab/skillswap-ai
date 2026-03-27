'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Send, Bot, Upload, User, Shield, Loader2, Check, X, ArrowUp, ArrowDown, Video, VideoOff, Maximize2, Minimize2, MessageCircle, Mic, MicOff, PhoneOff } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'

type Message = {
  id: string
  session_id: string
  sender_id: string | null
  sender_role: 'student' | 'expert' | 'ai' | 'signal'
  content: string
  created_at: string
}

type ChatSession = {
  id: string
  swap_id?: string
  student_id: string
  expert_id: string
  skill_name: string
  credits: number
  status: string
  proof_link: string | null
}

interface ChatRoomProps {
  session: ChatSession
  currentUserId: string
  expertName: string
  studentName: string
  initialMessages: Message[]
}

export function ChatRoom({ session, currentUserId, expertName, studentName, initialMessages }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [sessionStatus, setSessionStatus] = useState(session.status)
  
  // Video & WebRTC State
  const [isVideoOn, setIsVideoOn] = useState(false)
  const [isMicOn, setIsMicOn] = useState(true)
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null)
  const pc = useRef<RTCPeerConnection | null>(null)
  
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRef = useRef<HTMLVideoElement>(null)
  const [videoStartTime, setVideoStartTime] = useState<number | null>(null)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  const isExpert = currentUserId === session.expert_id
  const myRole = isExpert ? 'expert' : 'student'

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  // 1. WebRTC Signaling & PeerConnection Init
  const initPeerConnection = useCallback(() => {
    const configuration = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }
    const peer = new RTCPeerConnection(configuration)

    peer.ontrack = (event) => {
      console.log('📡 Remote track received:', event.streams[0])
      setRemoteStream(event.streams[0])
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0]
      }
    }

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        // Send ICE candidate to signaling channel
        sendSignal({ candidate: event.candidate })
      }
    }

    pc.current = peer
    return peer
  }, [])

  const sendSignal = async (data: any) => {
    await supabase.from('chat_messages').insert({
      session_id: session.id,
      sender_id: currentUserId,
      sender_role: 'signal', // Use a special role for signaling
      content: JSON.stringify(data)
    })
  }

  // Video Toggle
  const toggleVideo = async () => {
    if (!isVideoOn) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 1280, height: 720 }, 
            audio: true 
        })
        setLocalStream(stream)
        setIsVideoOn(true)
        setVideoStartTime(Date.now())
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream
        }

        // Add tracks to PeerConnection
        const peer = pc.current || initPeerConnection()
        stream.getTracks().forEach(track => peer.addTrack(track, stream))

        // If I am the initiator (expert or student who starts first)
        const offer = await peer.createOffer()
        await peer.setLocalDescription(offer)
        sendSignal({ offer })

      } catch (err) {
        console.error("Media access error:", err)
      }
    } else {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop())
      }
      setLocalStream(null)
      setIsVideoOn(false)
      setRemoteStream(null)
      if (pc.current) {
         pc.current.close()
         pc.current = null
      }
      
      // Save metadata
      if (videoStartTime && session.swap_id) {
         const minutes = Math.round((Date.now() - videoStartTime) / 60000)
         if (minutes >= 0) {
            await supabase.from('swaps').update({ 
                video_used: true,
                total_video_minutes: minutes || 1 
            }).eq('id', session.swap_id)
         }
      }
    }
  }

  const iceQueue = useRef<RTCIceCandidateInit[]>([])

  // Subscribe to real-time events (Signaling + Messages)
  useEffect(() => {
    const channel = supabase
      .channel(`chat-${session.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `session_id=eq.${session.id}`,
        },
        async (payload) => {
          const newMsg = payload.new as Message
          
          // HANDLE SIGNALS
          if (newMsg.sender_role === 'signal' && newMsg.sender_id !== currentUserId) {
            const data = JSON.parse(newMsg.content)
            const peer = pc.current || initPeerConnection()

            try {
              if (data.offer) {
                  await peer.setRemoteDescription(new RTCSessionDescription(data.offer))
                  const answer = await peer.createAnswer()
                  await peer.setLocalDescription(answer)
                  sendSignal({ answer })
                  
                  // Process queued candidates
                  while (iceQueue.current.length) {
                    const cand = iceQueue.current.shift()
                    if (cand) await peer.addIceCandidate(new RTCIceCandidate(cand))
                  }
              } else if (data.answer) {
                  await peer.setRemoteDescription(new RTCSessionDescription(data.answer))
                  // Process queued candidates
                  while (iceQueue.current.length) {
                    const cand = iceQueue.current.shift()
                    if (cand) await peer.addIceCandidate(new RTCIceCandidate(cand))
                  }
              } else if (data.candidate) {
                  if (peer.remoteDescription && peer.remoteDescription.type) {
                      await peer.addIceCandidate(new RTCIceCandidate(data.candidate))
                  } else {
                      iceQueue.current.push(data.candidate)
                  }
              }
            } catch (e) {
              console.error('Signaling error:', e)
            }
            return
          }

          // HANDLE REGULAR MESSAGES
          setMessages(prev => {
            if (prev.some(m => m.id === newMsg.id)) return prev
            return [...prev, newMsg]
          })
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [session.id, supabase, currentUserId, initPeerConnection])

  useEffect(() => { scrollToBottom() }, [messages, scrollToBottom])

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || sending || sessionStatus !== 'active') return
    const content = input.trim()
    setInput('')
    setSending(true)
    try {
      await supabase.from('chat_messages').insert({
        session_id: session.id,
        sender_id: currentUserId,
        sender_role: myRole,
        content,
      })
      // Local optimistic update removed to simplify the signaling flow logic
    } finally {
      setSending(false)
      inputRef.current?.focus()
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-56px)] bg-black overflow-hidden relative">
      
      {/* Header */}
      <div className="border-b border-white/5 px-6 py-4 flex items-center justify-between bg-zinc-950/80 backdrop-blur-xl shrink-0 z-20">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-500/10 rounded-2xl flex items-center justify-center border border-indigo-500/20">
            <User size={18} className="text-indigo-400" />
          </div>
          <div>
            <h2 className="font-black text-white text-sm tracking-tight leading-none mb-1">
              Room: {isExpert ? studentName : expertName}
            </h2>
            <div className="flex items-center gap-2">
               <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest bg-zinc-800/50 px-2 py-0.5 rounded-full border border-zinc-700/50">
                 {session.skill_name}
               </span>
               <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">
                 {remoteStream ? '🛰️ Connection Stable' : '🌑 Listening...'}
               </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleVideo}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${
              isVideoOn ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40' : 'bg-red-500/10 text-red-500 border border-red-500/30'
            }`}
          >
            {isVideoOn ? <Video size={18} /> : <VideoOff size={18} />}
          </button>
          <button
            onClick={() => setIsMicOn(!isMicOn)}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${
              isMicOn ? 'bg-zinc-800 text-white' : 'bg-red-500/10 text-red-500 border border-red-500/30'
            }`}
          >
            {isMicOn ? <Mic size={18} /> : <MicOff size={18} />}
          </button>
          <button
            onClick={() => { if(confirm('Leave session?')) window.history.back() }}
            className="w-10 h-10 flex items-center justify-center bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition"
          >
            <PhoneOff size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        
        {/* Left: Video Grid */}
        <div className="flex-1 relative bg-black overflow-hidden flex flex-col group">
           
           {/* MAIN: REMOTE VIDEO */}
           <div className="flex-1 flex items-center justify-center relative bg-gradient-to-br from-zinc-900 via-black to-zinc-950 overflow-hidden">
              <video 
                ref={remoteVideoRef} 
                autoPlay 
                playsInline 
                className={`w-full h-full object-cover transition-opacity duration-1000 ${remoteStream ? 'opacity-100' : 'opacity-0'}`}
              />
              
              {!remoteStream && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 bg-zinc-950/20 backdrop-blur-3xl">
                   <div className="w-24 h-24 rounded-full bg-zinc-900 flex items-center justify-center mb-6 ring-8 ring-black ring-offset-2 ring-offset-zinc-800 animate-pulse">
                      <User size={48} className="text-zinc-700" />
                   </div>
                   <h3 className="text-zinc-400 font-black uppercase tracking-widest text-lg">Waiting for Peer</h3>
                   <p className="text-zinc-700 text-xs font-bold uppercase tracking-widest mt-2 italic px-4">
                      Encrypted End-to-End Tunneling active. Ask the other party to go live.
                   </p>
                </div>
              )}

              {/* PiP: LOCAL VIDEO */}
              <AnimatePresence>
              {isVideoOn && (
                <motion.div 
                  drag
                  dragConstraints={{ left: -400, right: 0, top: -400, bottom: 0 }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className="absolute bottom-6 right-6 w-52 aspect-video rounded-3xl bg-black border-2 border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.8)] overflow-hidden z-[25] cursor-grab active:cursor-grabbing"
                >
                    <video 
                      ref={localVideoRef} 
                      autoPlay 
                      muted 
                      playsInline 
                      className="w-full h-full object-cover mirror"
                    />
                    <div className="absolute top-3 left-3 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded-lg text-[8px] font-black text-white uppercase tracking-widest border border-white/5">
                       Local View
                    </div>
                </motion.div>
              )}
              </AnimatePresence>
           </div>
        </div>

        {/* Right: AI Sidebar */}
        <div className="w-full md:w-[380px] border-l border-white/5 bg-zinc-950 flex flex-col z-30 shadow-2xl relative overflow-hidden">
           {/* Animated Background for Sidebar */}
           <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none" />
           
           {/* Chat Header */}
           <div className="p-4 border-b border-white/5 flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Live Transcript</span>
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                 <div className="w-1 h-1 bg-emerald-500 rounded-full animate-ping" />
                 <span className="text-[8px] font-black text-emerald-400 uppercase">AI Moderated</span>
              </div>
           </div>

           <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6 custom-scrollbar scroll-smooth relative z-10">
             {messages.filter(m => m.sender_role !== 'signal').map((msg) => (
               <div key={msg.id} className={`flex ${msg.sender_role === myRole ? 'justify-end' : 'justify-start'}`}>
                 <div className={`max-w-[85%] ${msg.sender_role === 'ai' ? 'w-full' : ''}`}>
                   
                   {msg.sender_role !== myRole && (
                     <p className={`text-[10px] font-black uppercase tracking-widest mb-2 flex items-center gap-1.5 ${msg.sender_role === 'ai' ? 'text-indigo-400' : 'text-zinc-500'}`}>
                       {msg.sender_role === 'ai' ? <Bot size={12} strokeWidth={2.5} /> : <User size={12} />}
                       {msg.sender_role === 'ai' ? 'AI Coordinator' : (msg.sender_role === 'expert' ? expertName : studentName)}
                     </p>
                   )}
                   
                   <div className={`rounded-[1.5rem] px-5 py-4 ${
                     msg.sender_role === 'ai' 
                        ? 'bg-indigo-500/5 border border-indigo-500/20 text-indigo-100 shadow-xl shadow-indigo-900/10' 
                        : msg.sender_role === myRole 
                           ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-950/20' 
                           : 'bg-zinc-900 border border-white/5 text-slate-100'
                   } ${msg.sender_role === myRole ? 'rounded-tr-none' : 'rounded-tl-none'}`}>
                     <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                     <div className="mt-2 flex items-center justify-end gap-1.5 text-[8px] font-black uppercase tracking-widest opacity-30">
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                     </div>
                   </div>
                 </div>
               </div>
             ))}
             <div ref={messagesEndRef} />
           </div>

           <div className="p-6 bg-zinc-900/50 border-t border-white/10 backdrop-blur-xl">
              {sessionStatus === 'active' ? (
                <form onSubmit={sendMessage} className="relative group">
                   <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="Proof or chat..."
                    className="w-full bg-zinc-950 border border-white/5 rounded-2xl pl-5 pr-14 py-4 text-sm text-white placeholder:text-zinc-600 outline-none focus:ring-1 focus:ring-indigo-500 transition shadow-inner"
                  />
                  <button
                    type="submit"
                    className="absolute right-2.5 top-2.5 w-9 h-9 flex items-center justify-center bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl transition-all shadow-xl active:scale-95"
                  >
                    <Send size={15} />
                  </button>
                </form>
              ) : (
                <div className="py-2 text-center text-[10px] font-black uppercase text-emerald-400 tracking-widest bg-emerald-500/10 rounded-xl border border-emerald-500/20">Session Sealed</div>
              )}
           </div>
        </div>

      </div>

      <style jsx>{`
        .mirror { transform: scaleX(-1); }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
      `}</style>
    </div>
  )
}
