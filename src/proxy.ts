import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/utils/supabase/middleware'

const PUBLIC_PATHS = ['/', '/login', '/register']
const AUTH_PREFIXES = ['/auth']

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip entirely for API routes and static assets
  if (pathname.startsWith('/api/')) {
    return NextResponse.next()
  }

  const isPublic =
    PUBLIC_PATHS.includes(pathname) ||
    AUTH_PREFIXES.some(p => pathname.startsWith(p))

  // No session cookie at all → redirect immediately without hitting Supabase network
  const hasSession = request.cookies.getAll().some(c =>
    c.name.startsWith('sb-') && c.name.endsWith('-auth-token')
  )

  if (!hasSession && !isPublic) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Has a session (or is public) — verify properly via Supabase
  return await updateSession(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
