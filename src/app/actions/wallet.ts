'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function initiateSwapAction(expertId: string, description: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Not authenticated')

  // Call the atomic RPC to ensure consistency
  // Names MUST match the SQL parameters exactly: p_learner_id, p_expert_id, p_description
  const { data, error } = await supabase.rpc('initiate_swap_rpc', {
    p_learner_id: user.id,
    p_expert_id: expertId,
    p_description: description
  })

  if (error) {
    console.error('Swap initiation error:', error)
    throw new Error(error.message || 'Failed to initiate swap')
  }

  revalidatePath('/dashboard')
  revalidatePath('/transactions')
  return data // returns the transaction id
}

export async function completeSwapAction(transactionId: string, learnerId: string, expertId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Not authenticated')

  const { error } = await supabase.rpc('complete_swap_rpc', {
    p_txn_id: transactionId,
    p_learner_id: learnerId,
    p_expert_id: expertId
  })

  if (error) {
    console.error('Swap completion error:', error)
    throw new Error(error.message || 'Failed to complete swap')
  }

  revalidatePath('/dashboard')
  revalidatePath('/transactions')
}
