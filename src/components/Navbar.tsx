'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signout } from '@/app/auth/actions'
import { LayoutDashboard, User, Briefcase, Users, ArrowLeftRight, LogOut, MessageCircle } from 'lucide-react'

const links = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/chats', label: 'Chats', icon: MessageCircle },
  { href: '/tasks', label: 'Tasks', icon: Briefcase },
  { href: '/experts', label: 'Experts', icon: Users },
  { href: '/transactions', label: 'History', icon: ArrowLeftRight },
]

import { useNotificationState } from '@/context/NotificationContext'

import { NotificationBell } from '@/components/NotificationBell'

export function Navbar({ email, userId }: { email: string; userId: string }) {
  const pathname = usePathname()
  const { unreadCount } = useNotificationState()

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/60 bg-zinc-950/80 backdrop-blur-lg">
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between h-14">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-xs font-bold text-white">S</div>
          <span className="font-bold text-base tracking-tight text-white hidden sm:block">SkillSwap</span>
        </Link>
 
        {/* Nav links */}
        <nav className="flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href
            const isNotificationIcon = href === '/dashboard' || href === '/chats'
            
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition relative ${
                  active
                    ? 'bg-zinc-800 text-white font-medium'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
                }`}
              >
                <Icon size={14} />
                <span className="hidden md:inline">{label}</span>
                
                {isNotificationIcon && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-0.5 w-2 h-2 bg-indigo-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.6)] animate-pulse" />
                )}
              </Link>
            )
          })}
        </nav>
 
        {/* Right */}
        <div className="flex items-center gap-3 shrink-0">
          <NotificationBell userId={userId} />
          <span className="text-xs text-zinc-500 hidden lg:block">{email}</span>
          <form action={signout}>
            <button className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition">
              <LogOut size={12} />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </form>
        </div>
      </div>
    </header>
  )
}
