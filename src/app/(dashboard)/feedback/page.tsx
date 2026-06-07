import { createClient } from '@/lib/supabase/server'
import { FeedbackClient } from './FeedbackClient'

export const dynamic = 'force-dynamic'

export default async function FeedbackPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.from('feedback').select('*').order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching feedback:', error)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-charcoal font-archivo">Feedback</h2>
      </div>
      <FeedbackClient initialData={data || []} />
    </div>
  )
}
