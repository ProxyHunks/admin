import { createClient } from '@/lib/supabase/server'
import { SupportClient } from './SupportClient'

export const dynamic = 'force-dynamic'

export default async function SupportPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.from('support_tickets').select('*').order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching support tickets:', error)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-charcoal font-archivo">Support Tickets</h2>
      </div>
      <SupportClient initialData={data || []} />
    </div>
  )
}
