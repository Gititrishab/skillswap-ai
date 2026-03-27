import { signup } from '@/app/auth/actions'
import Link from 'next/link'

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>
}) {
  const params = await searchParams

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center px-4">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-8">
        <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-sm font-bold">S</div>
        <span className="font-bold text-lg tracking-tight">SkillSwap AI</span>
      </Link>

      <div className="w-full max-w-sm">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl">
          <h1 className="text-2xl font-bold mb-1">Create your account</h1>
          <p className="text-zinc-400 text-sm mb-6">Start swapping skills and earning time credits.</p>

          <form className="flex flex-col gap-4">
            <div>
              <label className="text-sm font-medium text-zinc-300 block mb-1.5" htmlFor="full_name">
                Full Name
              </label>
              <input
                id="full_name"
                name="full_name"
                type="text"
                placeholder="John Doe"
                required
                className="w-full rounded-lg px-4 py-2.5 bg-zinc-800 border border-zinc-700 text-white placeholder:text-zinc-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition text-sm"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-zinc-300 block mb-1.5" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com (optional)"
                className="w-full rounded-lg px-4 py-2.5 bg-zinc-800 border border-zinc-700 text-white placeholder:text-zinc-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition text-sm"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-zinc-300 block mb-1.5" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Min. 8 characters"
                required
                minLength={8}
                className="w-full rounded-lg px-4 py-2.5 bg-zinc-800 border border-zinc-700 text-white placeholder:text-zinc-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition text-sm"
              />
            </div>

            {params.message && (
              <div className="p-3 bg-red-900/40 border border-red-800 rounded-lg text-red-200 text-sm">
                {params.message}
              </div>
            )}

            <button
              formAction={signup}
              className="w-full mt-2 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-lg font-semibold transition shadow-lg shadow-indigo-900/30 text-sm"
            >
              Create Account
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-zinc-500 mt-5">
          Already have an account?{' '}
          <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}
