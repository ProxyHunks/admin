import { createClient } from '@/lib/supabase/server'
import { WaitlistClient } from './WaitlistClient'

export const dynamic = 'force-dynamic'

export default async function WaitlistPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.from('waitlist_entries').select('*').order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching waitlist:', error)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-charcoal font-archivo">Waitlist</h2>
      </div>
      <WaitlistClient initialData={data || []} />
    </div>
  )
}
