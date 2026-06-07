import { createClient } from '@/lib/supabase/server'
import { OrdersClient } from './OrdersClient'

export const dynamic = 'force-dynamic'

export default async function OrdersPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching orders:', error)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-charcoal font-archivo">Orders</h2>
      </div>
      <OrdersClient initialData={data || []} />
    </div>
  )
}
