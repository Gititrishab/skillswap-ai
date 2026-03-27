import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Briefcase, Plus, Clock, User, Coins } from 'lucide-react'
import { createTask, acceptTask, completeTask } from './actions'
import { TaskFormToggle } from '@/components/TaskFormToggle'

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  // Get all open tasks + tasks assigned to current user
  const { data: tasks } = await supabase
    .from('tasks')
    .select('*, poster:profiles!poster_id(full_name), worker:profiles!assigned_to(full_name)')
    .order('created_at', { ascending: false })

  const openTasks = tasks?.filter(t => t.status === 'open' && t.poster_id !== user.id) ?? []
  const myPostedTasks = tasks?.filter(t => t.poster_id === user.id) ?? []
  const myAcceptedTasks = tasks?.filter(t => t.assigned_to === user.id && t.status === 'assigned') ?? []

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Briefcase size={22} /> Task Marketplace</h1>
          <p className="text-zinc-400 text-sm mt-1">Post tasks or accept work to earn time credits.</p>
        </div>
      </div>

      {params.message && (
        <div className="p-3 bg-red-900/40 border border-red-800 rounded-lg text-red-200 text-sm">{params.message}</div>
      )}

      {/* Post new task */}
      <TaskFormToggle>
        <form action={createTask} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold flex items-center gap-2"><Plus size={16} /> Post a New Task</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-zinc-400 block mb-1">Title</label>
              <input name="title" required placeholder="e.g. Need help with React" className="w-full rounded-lg px-3 py-2 bg-zinc-800 border border-zinc-700 text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition" />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-400 block mb-1">Skill Required</label>
              <input name="skill_required" required placeholder="e.g. React, Python" className="w-full rounded-lg px-3 py-2 bg-zinc-800 border border-zinc-700 text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1">Description</label>
            <textarea name="description" required rows={2} placeholder="Describe what you need..." className="w-full rounded-lg px-3 py-2 bg-zinc-800 border border-zinc-700 text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition resize-none" />
          </div>
          <div className="flex items-end gap-4">
            <div className="flex-1">
              <label className="text-xs font-medium text-zinc-400 block mb-1">Credits to Pay</label>
              <input name="credits_offered" type="number" step="0.1" min="0.1" required placeholder="0.5" className="w-full rounded-lg px-3 py-2 bg-zinc-800 border border-zinc-700 text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition" />
            </div>
            <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition">Post Task</button>
          </div>
        </form>
      </TaskFormToggle>

      {/* My Accepted Tasks */}
      {myAcceptedTasks.length > 0 && (
        <div>
          <h2 className="text-base font-semibold mb-3 text-emerald-400">Your Active Jobs</h2>
          <div className="space-y-3">
            {myAcceptedTasks.map(task => (
              <div key={task.id} className="bg-emerald-900/20 border border-emerald-500/20 rounded-xl p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-white text-sm">{task.title}</h3>
                    <p className="text-xs text-zinc-400 mt-1">{task.description}</p>
                    <p className="text-xs text-emerald-300 mt-2 font-medium">+{task.credits_offered} credits on completion</p>
                  </div>
                  <span className="px-2 py-1 bg-emerald-500/20 text-emerald-300 text-xs rounded-full font-medium">In Progress</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* My Posted Tasks */}
      {myPostedTasks.length > 0 && (
        <div>
          <h2 className="text-base font-semibold mb-3">Your Posted Tasks</h2>
          <div className="space-y-3">
            {myPostedTasks.map(task => (
              <div key={task.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-white text-sm">{task.title}</h3>
                    <p className="text-xs text-zinc-400 mt-1">{task.description}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-indigo-300"><Coins size={11} className="inline mr-1" />{task.credits_offered} cr</span>
                      {task.worker && <span className="text-xs text-zinc-400"><User size={11} className="inline mr-1" />{(task.worker as { full_name: string }).full_name}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {task.status === 'assigned' && (
                      <form action={completeTask}>
                        <input type="hidden" name="task_id" value={task.id} />
                        <button type="submit" className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium transition">
                          Mark Complete
                        </button>
                      </form>
                    )}
                    <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                      task.status === 'open' ? 'bg-indigo-500/20 text-indigo-300' :
                      task.status === 'assigned' ? 'bg-amber-500/20 text-amber-300' :
                      'bg-emerald-500/20 text-emerald-300'
                    }`}>{task.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Open Tasks */}
      <div>
        <h2 className="text-base font-semibold mb-3">Available Tasks</h2>
        {openTasks.length > 0 ? (
          <div className="space-y-3">
            {openTasks.map(task => (
              <div key={task.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-white text-sm">{task.title}</h3>
                    <p className="text-xs text-zinc-400 mt-1">{task.description}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-amber-300"><Coins size={11} className="inline mr-1" />{task.credits_offered} cr</span>
                      <span className="text-xs text-zinc-500">{task.skill_required}</span>
                      <span className="text-xs text-zinc-500"><User size={11} className="inline mr-1" />{(task.poster as { full_name: string })?.full_name}</span>
                      <span className="text-xs text-zinc-600"><Clock size={11} className="inline mr-1" />{new Date(task.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <form action={acceptTask}>
                    <input type="hidden" name="task_id" value={task.id} />
                    <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium transition whitespace-nowrap">
                      Accept Task
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 text-zinc-500 text-sm bg-zinc-900/50 border border-dashed border-zinc-700 rounded-xl">
            No open tasks at the moment. Check back soon!
          </div>
        )}
      </div>
    </div>
  )
}
