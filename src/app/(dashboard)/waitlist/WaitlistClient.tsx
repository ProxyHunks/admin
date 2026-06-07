'use client'

import { DataTable } from '@/components/ui/DataTable'
import { FormModal, FormField } from '@/components/ui/FormModal'
import { DetailModal } from '@/components/ui/DetailModal'
import { WaitlistEntry } from '@/types'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { format } from 'date-fns'

const formFields: FormField[] = [
  { key: 'email', label: 'Email', type: 'email', required: true, placeholder: 'user@example.com' },
  { key: 'full_name', label: 'Full Name', type: 'text', placeholder: 'John Doe' },
  { key: 'first_name', label: 'First Name', type: 'text', placeholder: 'John' },
  { key: 'last_name', label: 'Last Name', type: 'text', placeholder: 'Doe' },
  { key: 'company', label: 'Company', type: 'text', placeholder: 'Acme Inc.' },
  { key: 'phone_number', label: 'Phone Number', type: 'text', placeholder: '+1 234 567 8900' },
  { key: 'country', label: 'Country', type: 'text', placeholder: 'United States' },
  { key: 'estimated_users', label: 'Estimated Users', type: 'text', placeholder: '10-50' },
  { key: 'package', label: 'Package', type: 'select', options: [
    { value: 'starter', label: 'Starter' },
    { value: 'professional', label: 'Professional' },
    { value: 'enterprise', label: 'Enterprise' },
  ]},
  { key: 'thal_addon', label: 'Thal AI Add-on', type: 'checkbox', placeholder: 'Include Thal AI add-on' },
  { key: 'how_learned', label: 'How They Learned About Us', type: 'text', placeholder: 'Google, referral...' },
  { key: 'subject', label: 'Subject', type: 'text' },
  { key: 'message', label: 'Message', type: 'textarea' },
]

const detailFields = [
  { key: 'email', label: 'Email' },
  { key: 'full_name', label: 'Full Name' },
  { key: 'first_name', label: 'First Name' },
  { key: 'last_name', label: 'Last Name' },
  { key: 'company', label: 'Company' },
  { key: 'phone_number', label: 'Phone' },
  { key: 'country', label: 'Country' },
  { key: 'company_address', label: 'Company Address' },
  { key: 'estimated_users', label: 'Estimated Users' },
  { key: 'package', label: 'Package' },
  { key: 'thal_addon', label: 'Thal AI Add-on', type: 'boolean' as const },
  { key: 'how_learned', label: 'How Learned' },
  { key: 'subject', label: 'Subject' },
  { key: 'message', label: 'Message' },
  { key: 'created_at', label: 'Date Joined', type: 'date' as const },
]

export function WaitlistClient({ initialData }: { initialData: WaitlistEntry[] }) {
  const [data, setData] = useState<WaitlistEntry[]>(initialData)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<WaitlistEntry | null>(null)
  const [viewItem, setViewItem] = useState<WaitlistEntry | null>(null)
  const supabase = createClient()
  const router = useRouter()

  const columns = [
    { key: 'email', header: 'Email' },
    { 
      key: 'name', 
      header: 'Name', 
      render: (item: WaitlistEntry) => item.full_name || `${item.first_name || ''} ${item.last_name || ''}`.trim() || '-' 
    },
    { key: 'company', header: 'Company', render: (item: WaitlistEntry) => item.company || '-' },
    { key: 'phone_number', header: 'Phone', render: (item: WaitlistEntry) => item.phone_number || '-' },
    { key: 'country', header: 'Country', render: (item: WaitlistEntry) => item.country || '-' },
    { key: 'estimated_users', header: 'Est. Users', render: (item: WaitlistEntry) => item.estimated_users || '-' },
    { key: 'package', header: 'Package', render: (item: WaitlistEntry) => item.package || '-' },
    { 
      key: 'thal_addon', 
      header: 'Thal AI?', 
      render: (item: WaitlistEntry) => item.thal_addon ? '✅ Yes' : '❌ No' 
    },
    { 
      key: 'created_at', 
      header: 'Date', 
      render: (item: WaitlistEntry) => item.created_at ? format(new Date(item.created_at), 'MMM dd, yyyy') : '-' 
    },
  ]

  const handleCreate = async (formData: Record<string, any>) => {
    const { error } = await supabase.from('waitlist_entries').insert(formData)
    if (error) throw error
    router.refresh()
    const { data: newData } = await supabase.from('waitlist_entries').select('*').order('created_at', { ascending: false })
    if (newData) setData(newData)
  }

  const handleEdit = async (formData: Record<string, any>) => {
    if (!editItem) return
    const { error } = await supabase.from('waitlist_entries').update(formData).eq('id', editItem.id)
    if (error) throw error
    setData(data.map(d => d.id === editItem.id ? { ...d, ...formData } : d))
    router.refresh()
  }

  const handleDelete = async (item: WaitlistEntry) => {
    if (!confirm('Are you sure you want to delete this entry?')) return
    const { error } = await supabase.from('waitlist_entries').delete().eq('id', item.id)
    if (!error) {
      setData(data.filter(d => d.id !== item.id))
      router.refresh()
    }
  }

  const handleBulkDelete = async (items: WaitlistEntry[]) => {
    if (!confirm(`Are you sure you want to delete ${items.length} entries?`)) return
    const ids = items.map(i => i.id)
    const { error } = await supabase.from('waitlist_entries').delete().in('id', ids)
    if (!error) {
      setData(data.filter(d => !ids.includes(d.id)))
      router.refresh()
    }
  }

  return (
    <>
      <DataTable 
        data={data} 
        columns={columns} 
        searchKey="email"
        title="Waitlist"
        onCreate={() => setShowForm(true)}
        onView={(item) => setViewItem(item)}
        onEdit={(item) => { setEditItem(item); setShowForm(true) }}
        onDelete={handleDelete}
        onBulkDelete={handleBulkDelete}
      />

      <FormModal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditItem(null) }}
        onSubmit={editItem ? handleEdit : handleCreate}
        title={editItem ? 'Edit Waitlist Entry' : 'Add Waitlist Entry'}
        fields={formFields}
        initialValues={editItem ? {
          email: editItem.email,
          full_name: editItem.full_name,
          first_name: editItem.first_name,
          last_name: editItem.last_name,
          company: editItem.company,
          phone_number: editItem.phone_number,
          country: editItem.country,
          estimated_users: editItem.estimated_users,
          package: editItem.package,
          thal_addon: editItem.thal_addon,
          how_learned: editItem.how_learned,
          subject: editItem.subject,
          message: editItem.message,
        } : {}}
      />

      <DetailModal
        isOpen={!!viewItem}
        onClose={() => setViewItem(null)}
        title="Waitlist Entry Details"
        data={viewItem}
        fields={detailFields}
      />
    </>
  )
}
