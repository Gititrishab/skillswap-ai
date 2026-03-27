'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { initiateSwapAction } from './wallet'
import { redirect } from 'next/navigation'

export async function createSwapRequest(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Not authenticated')

  const expertId = formData.get('expert_id') as string
  const goal = formData.get('goal') as string
  const skillName = formData.get('skill_name') as string

  if (!expertId || !goal) {
    throw new Error('Expert ID and Goal are required')
  }

  // 1. Initiate the wallet lock (Escrow)
  const transactionId = await initiateSwapAction(expertId, `Swap Request: ${goal.substring(0, 50)}...`)

  // 2. Create the Swap record
  const { error } = await supabase
    .from('swaps')
    .insert({
      learner_id: user.id,
      expert_id: expertId,
      skill_name: skillName || 'Swap Session',
      goal: goal,
      status: 'pending',
      transaction_id: transactionId
    })

  // 3. Create a persistent notification for the Expert
  await supabase
    .from('notifications')
    .insert({
      user_id: expertId,
      title: 'New Swap Request!',
      message: `${user.email} wants to learn ${skillName || 'a new skill'} from you.`,
      link: '/dashboard'
    })

  if (error) {
    console.error('Error creating swap:', error)
    throw new Error(`Failed to create swap request: ${error.message}`)
  }

  revalidatePath('/dashboard')
  revalidatePath('/swaps')
  redirect('/dashboard?message=Swap request sent successfully!')
}

export async function acceptSwapRequest(swapId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Not authenticated')

  // 1. Fetch swap details
  const { data: swap, error: fetchError } = await supabase
    .from('swaps')
    .select('*')
    .eq('id', swapId)
    .single()

  if (fetchError || !swap) throw new Error('Swap not found')

  // 2. Update status
  const { error: updateError } = await supabase
    .from('swaps')
    .update({ status: 'accepted' })
    .eq('id', swapId)
    .eq('expert_id', user.id)

  if (updateError) throw new Error('Failed to update swap status')

  // 3. Create chat session
  const { data: chatSession, error: chatError } = await supabase
    .from('chat_sessions')
    .insert({
      student_id: swap.learner_id,
      expert_id: swap.expert_id,
      skill_name: swap.skill_name,
      swap_id: swapId,
      credits: 1.0,
      status: 'active'
    })
    .select()
    .single()

  if (chatError) throw new Error('Failed to create chat session')

  // 4. Create initial AI message
  await supabase
    .from('chat_messages')
    .insert({
      session_id: chatSession.id,
      sender_role: 'ai',
      content: `Hello! I see you are here to work on "${swap.skill_name}". Let's get started!`
    })

  // 5. Notify the student
  await supabase
    .from('notifications')
    .insert({
      user_id: swap.learner_id,
      title: 'Swap Accepted!',
      message: `Your request for ${swap.skill_name} was accepted!`,
      link: `/chat/${chatSession.id}`
    })

  revalidatePath('/dashboard')
  revalidatePath('/swaps')
  
  // 4. Redirect to chat
  redirect(`/chat/${chatSession.id}`)
}

export async function rejectSwapRequest(swapId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase
    .from('swaps')
    .update({ status: 'rejected' })
    .eq('id', swapId)
    .eq('expert_id', user.id)

  if (error) throw new Error('Failed to reject swap')

  revalidatePath('/dashboard')
  revalidatePath('/swaps')
}
