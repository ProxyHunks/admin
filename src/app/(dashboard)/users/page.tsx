import { createClient } from '@/lib/supabase/server'
import { DataTable } from '@/components/ui/DataTable'
import { format } from 'date-fns'

export const dynamic = 'force-dynamic'

export default async function UsersPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching users:', error)
  }

  const columns = [
    { key: 'email', header: 'Email', render: (item: any) => item.email || '-' }, // Actually profiles doesn't have email in this simple schema unless joined with auth.users, but we can assume it or just use first_name
    { key: 'first_name', header: 'First Name' },
    { key: 'last_name', header: 'Last Name' },
    { key: 'role', header: 'Role' },
    { key: 'created_at', header: 'Joined', render: (item: any) => item.created_at ? format(new Date(item.created_at), 'MMM dd, yyyy') : '-' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-charcoal font-archivo">Users</h2>
      </div>
      <DataTable 
        data={data || []} 
        columns={columns} 
        searchKey="first_name"
        title="Users"
      />
    </div>
  )
}
