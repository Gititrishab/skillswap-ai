'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createTask(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const skill_required = formData.get('skill_required') as string
  const credits_offered = parseFloat(formData.get('credits_offered') as string)

  // Check balance
  const { data: profile } = await supabase.from('profiles').select('time_balance').eq('id', user.id).single()
  if (!profile || parseFloat(profile.time_balance) < credits_offered) {
    redirect('/tasks?message=Insufficient credits')
  }

  const { error } = await supabase.from('tasks').insert({
    poster_id: user.id,
    title,
    description,
    skill_required,
    credits_offered,
    status: 'open',
  })

  if (error) throw new Error(error.message)
  revalidatePath('/tasks')
}

export async function acceptTask(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const taskId = formData.get('task_id') as string

  // Get task details
  const { data: task } = await supabase.from('tasks').select('*').eq('id', taskId).eq('status', 'open').single()
  if (!task) throw new Error('Task not found or already taken')

  // Update task
  const { error } = await supabase.from('tasks').update({
    assigned_to: user.id,
    status: 'assigned',
  }).eq('id', taskId)

  if (error) throw new Error(error.message)

  // Create chat session (poster = student, worker = expert)
  const { data: chatSession } = await supabase.from('chat_sessions').insert({
    task_id: taskId,
    student_id: task.poster_id,
    expert_id: user.id,
    skill_name: task.skill_required,
    credits: task.credits_offered,
    status: 'active',
  }).select().single()

  revalidatePath('/tasks')

  if (chatSession) {
    redirect(`/chat/${chatSession.id}`)
  }
}

export async function completeTask(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const taskId = formData.get('task_id') as string

  // Get task
  const { data: task } = await supabase.from('tasks').select('*').eq('id', taskId).single()
  if (!task || task.poster_id !== user.id) throw new Error('Unauthorized')

  // Transfer credits: poster → assigned worker
  const { data: posterProfile } = await supabase.from('profiles').select('time_balance').eq('id', task.poster_id).single()
  const { data: workerProfile } = await supabase.from('profiles').select('time_balance').eq('id', task.assigned_to).single()

  if (!posterProfile || !workerProfile) throw new Error('Profile not found')

  const newPosterBalance = parseFloat(posterProfile.time_balance) - task.credits_offered
  const newWorkerBalance = parseFloat(workerProfile.time_balance) + task.credits_offered

  // Update balances
  await supabase.from('profiles').update({ time_balance: newPosterBalance }).eq('id', task.poster_id)
  await supabase.from('profiles').update({ time_balance: newWorkerBalance }).eq('id', task.assigned_to)

  // Mark task completed
  await supabase.from('tasks').update({ status: 'completed' }).eq('id', taskId)

  // Record transaction
  await supabase.from('transactions').insert({
    sender_id: task.poster_id,
    receiver_id: task.assigned_to,
    amount: task.credits_offered,
    status: 'completed',
    task_description: task.title,
  })

  revalidatePath('/tasks')
  revalidatePath('/dashboard')
  revalidatePath('/transactions')
}
