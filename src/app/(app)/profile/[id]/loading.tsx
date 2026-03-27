export default function ProfileLoadingSkeleton() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-pulse">

      {/* Hero Skeleton */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
        {/* Cover */}
        <div className="h-32 bg-zinc-800 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-800 via-zinc-700/60 to-zinc-800 animate-shimmer" />
        </div>

        <div className="px-6 pb-6">
          {/* Avatar */}
          <div className="flex items-end justify-between -mt-10 mb-4">
            <div className="w-20 h-20 rounded-2xl bg-zinc-700 border-4 border-zinc-900 shrink-0" />
            <div className="h-9 w-24 rounded-lg bg-zinc-800" />
          </div>

          {/* Name + headline */}
          <div className="space-y-2 mb-3">
            <div className="h-5 w-48 rounded-lg bg-zinc-700" />
            <div className="h-3.5 w-64 rounded-lg bg-zinc-800" />
          </div>

          {/* Bio */}
          <div className="space-y-1.5 mb-4">
            <div className="h-3 w-full rounded bg-zinc-800" />
            <div className="h-3 w-5/6 rounded bg-zinc-800" />
            <div className="h-3 w-3/4 rounded bg-zinc-800" />
          </div>

          {/* Stats row */}
          <div className="flex gap-4">
            <div className="h-3 w-20 rounded bg-zinc-800" />
            <div className="h-3 w-20 rounded bg-zinc-800" />
            <div className="h-3 w-24 rounded bg-zinc-800" />
          </div>
        </div>
      </div>

      {/* Skills Skeleton */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <div className="h-4 w-24 rounded bg-zinc-700 mb-4" />
        <div className="flex flex-wrap gap-2">
          {[80, 64, 96, 72, 56, 88].map((w, i) => (
            <div
              key={i}
              className="h-7 rounded-lg bg-zinc-800"
              style={{ width: `${w}px` }}
            />
          ))}
        </div>
      </div>

      {/* Experience Skeleton */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <div className="h-4 w-28 rounded bg-zinc-700 mb-5" />
        <div className="relative pl-6 border-l-2 border-zinc-800 space-y-6">
          {[1, 2].map((i) => (
            <div key={i} className="relative">
              <div className="absolute -left-[25px] top-1 w-3 h-3 rounded-full bg-zinc-700 border-2 border-zinc-900" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-40 rounded bg-zinc-700" />
                <div className="h-3 w-28 rounded bg-zinc-800" />
                <div className="h-3 w-32 rounded bg-zinc-800/60" />
                <div className="h-3 w-full rounded bg-zinc-800/50 mt-2" />
                <div className="h-3 w-4/5 rounded bg-zinc-800/40" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Education & Certs Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {[0, 1].map((i) => (
          <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            <div className="h-4 w-24 rounded bg-zinc-700 mb-4" />
            <div className="space-y-3">
              {[1, 2].map((j) => (
                <div key={j} className="bg-zinc-800/40 rounded-lg p-3 space-y-1.5">
                  <div className="h-3.5 w-3/4 rounded bg-zinc-700" />
                  <div className="h-3 w-1/2 rounded bg-zinc-800" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}
