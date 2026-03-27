import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Users, Filter } from 'lucide-react'
import { ExpertCard } from '@/components/ExpertCard'
import Link from 'next/link'

export default async function ExpertsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  const { category: activeCategory } = await searchParams

  // Get current user's profile for smart sorting
  const { data: currentUserProfile } = await supabase
    .from('profiles')
    .select('primary_category')
    .eq('id', user.id)
    .single()

  // Build query
  let query = supabase
    .from('profiles')
    .select('id, full_name, bio, time_balance, primary_category, skills(*)')
    .neq('id', user.id)

  if (activeCategory) {
    query = query.eq('primary_category', activeCategory)
  }

  const { data: expertProfiles } = await query

  // Client-side grouping (if needed) and sorting
  let sortedExperts = (expertProfiles || []).map(profile => ({
    profile: {
      id: profile.id,
      full_name: profile.full_name,
      bio: profile.bio,
      time_balance: profile.time_balance,
      primary_category: profile.primary_category
    },
    skills: profile.skills || []
  }))

  // Smart sorting: if no category is active, put experts from user's category first
  if (!activeCategory && currentUserProfile?.primary_category) {
    sortedExperts.sort((a, b) => {
      const aMatches = a.profile.primary_category === currentUserProfile.primary_category
      const bMatches = b.profile.primary_category === currentUserProfile.primary_category
      if (aMatches && !bMatches) return -1
      if (!aMatches && bMatches) return 1
      return 0
    })
  }

  const categories = [
    { id: 'all', label: 'All Feeds', color: 'zinc' },
    { id: 'technical', label: 'Technical', color: 'blue' },
    { id: 'non-technical', label: 'Non-Technical', color: 'amber' },
    { id: 'soft-skills', label: 'Soft Skills', color: 'emerald' },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Users size={22} /> Expert Discovery</h1>
          <p className="text-zinc-400 text-sm mt-1">Browse skilled people you can hire with your time credits.</p>
        </div>

        {/* Category Toggle */}
        <div className="inline-flex p-1 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-inner">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id || (!activeCategory && cat.id === 'all')
            return (
              <Link
                key={cat.id}
                href={cat.id === 'all' ? '/experts' : `/experts?category=${cat.id}`}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? `bg-zinc-800 text-white shadow-sm border border-zinc-700`
                    : `text-zinc-500 hover:text-zinc-300`
                }`}
              >
                {cat.label}
              </Link>
            )
          })}
        </div>
      </div>

      {sortedExperts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedExperts.map(({ profile, skills }) => (
            <ExpertCard key={profile.id} profile={profile} skills={skills} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-zinc-500 bg-zinc-900/40 border border-dashed border-zinc-800 rounded-2xl">
          <Filter size={40} className="mx-auto mb-4 text-zinc-700" />
          <h3 className="text-xl font-semibold text-zinc-400 mb-2">No experts found in this category</h3>
          <p className="max-w-xs mx-auto text-sm text-zinc-600">
            Try switching to another category or browse the full feed to find what you're looking for.
          </p>
          <Link 
            href="/experts"
            className="inline-block mt-6 px-6 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-sm font-medium transition"
          >
            Reset Filters
          </Link>
        </div>
      )}
    </div>
  )
}
