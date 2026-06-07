import { createClient } from '@/lib/supabase/server'
import { SalesClient } from './SalesClient'

export const dynamic = 'force-dynamic'

export default async function SalesPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.from('sales_inquiries').select('*').order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching sales:', error)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-charcoal font-archivo">Sales Inquiries</h2>
      </div>
      <SalesClient initialData={data || []} />
    </div>
  )
}
