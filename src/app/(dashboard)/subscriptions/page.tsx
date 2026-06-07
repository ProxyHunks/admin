import { createClient } from '@/lib/supabase/server'
import { SubscriptionsClient } from './SubscriptionsClient'

export const dynamic = 'force-dynamic'

export default async function SubscriptionsPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.from('subscriptions').select('*').order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching subscriptions:', error)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-charcoal font-archivo">Subscriptions</h2>
      </div>
      <SubscriptionsClient initialData={data || []} />
    </div>
  )
}
