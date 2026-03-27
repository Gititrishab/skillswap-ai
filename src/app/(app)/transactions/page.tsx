import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import WalletDashboard from '@/components/WalletDashboard'

export default async function TransactionsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return redirect('/login')

  // Fetch full profile and wallet history
  const { data: profile } = await supabase
    .from('profiles')
    .select('time_balance, pending_balance')
    .eq('id', user.id)
    .single()

  const { data: transactions } = await supabase
    .from('Wallet_Transactions')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="py-8">
      <WalletDashboard 
        balance={parseFloat(profile?.time_balance || '0')} 
        pendingBalance={parseFloat(profile?.pending_balance || '0')}
        transactions={(transactions || []).map(tx => ({
            id: tx.id,
            amount: parseFloat(tx.amount || '0'),
            type: tx.type,
            status: tx.status,
            description: tx.description || '',
            created_at: tx.created_at
        }))}
      />
    </div>
  )
}
