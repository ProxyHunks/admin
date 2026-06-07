'use client'

import { DataTable } from '@/components/ui/DataTable'
import { FormModal, FormField } from '@/components/ui/FormModal'
import { DetailModal } from '@/components/ui/DetailModal'
import { Subscription } from '@/types'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { format } from 'date-fns'

const statusColors: Record<string, string> = {
  active: 'bg-green-100 text-green-800',
  past_due: 'bg-yellow-100 text-yellow-800',
  canceled: 'bg-red-100 text-red-800',
  trialing: 'bg-blue-100 text-blue-800',
}

const formFields: FormField[] = [
  { key: 'email', label: 'Email', type: 'email', required: true, placeholder: 'user@example.com' },
  { key: 'plan', label: 'Plan', type: 'select', required: true, options: [
    { value: 'starter', label: 'Starter' },
    { value: 'professional', label: 'Professional' },
    { value: 'enterprise', label: 'Enterprise' },
  ]},
  { key: 'status', label: 'Status', type: 'select', options: [
    { value: 'active', label: 'Active' },
    { value: 'trialing', label: 'Trialing' },
    { value: 'past_due', label: 'Past Due' },
    { value: 'canceled', label: 'Canceled' },
  ]},
]

const detailFields = [
  { key: 'email', label: 'Email' },
  { key: 'plan', label: 'Plan' },
  { key: 'status', label: 'Status', type: 'badge' as const, badgeColors: statusColors },
  { key: 'created_at', label: 'Created', type: 'date' as const },
  { key: 'updated_at', label: 'Updated', type: 'date' as const },
]

export function SubscriptionsClient({ initialData }: { initialData: Subscription[] }) {
  const [data, setData] = useState<Subscription[]>(initialData)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<Subscription | null>(null)
  const [viewItem, setViewItem] = useState<Subscription | null>(null)
  const supabase = createClient()
  const router = useRouter()

  const handleUpdateStatus = async (item: Subscription, newStatus: string) => {
    const { error } = await supabase
      .from('subscriptions')
      .update({ status: newStatus })
      .eq('id', item.id)
    
    if (!error) {
      setData(data.map(d => d.id === item.id ? { ...d, status: newStatus } : d))
      router.refresh()
    }
  }

  const columns = [
    { key: 'email', header: 'Email' },
    { key: 'plan', header: 'Plan', render: (item: Subscription) => (
      <span className="px-2.5 py-0.5 bg-orange/10 text-orange-dark rounded text-xs font-semibold uppercase tracking-wide">
        {item.plan}
      </span>
    )},
    { 
      key: 'status', 
      header: 'Status', 
      render: (item: Subscription) => (
        <select
          value={item.status || 'active'}
          onChange={(e) => { e.stopPropagation(); handleUpdateStatus(item, e.target.value) }}
          className={`px-2 py-1 rounded text-xs font-medium focus:outline-none cursor-pointer ${statusColors[item.status || 'active']}`}
        >
          <option value="active">Active</option>
          <option value="trialing">Trialing</option>
          <option value="past_due">Past Due</option>
          <option value="canceled">Canceled</option>
        </select>
      )
    },
    { 
      key: 'created_at', 
      header: 'Created', 
      render: (item: Subscription) => item.created_at ? format(new Date(item.created_at), 'MMM dd, yyyy') : '-' 
    },
  ]

  const handleCreate = async (formData: Record<string, any>) => {
    const { error } = await supabase.from('subscriptions').insert(formData)
    if (error) throw error
    const { data: newData } = await supabase.from('subscriptions').select('*').order('created_at', { ascending: false })
    if (newData) setData(newData)
    router.refresh()
  }

  const handleEdit = async (formData: Record<string, any>) => {
    if (!editItem) return
    const { error } = await supabase.from('subscriptions').update(formData).eq('id', editItem.id)
    if (error) throw error
    setData(data.map(d => d.id === editItem.id ? { ...d, ...formData } : d))
    router.refresh()
  }

  const handleDelete = async (item: Subscription) => {
    if (!confirm('Are you sure you want to delete this subscription?')) return
    const { error } = await supabase.from('subscriptions').delete().eq('id', item.id)
    if (!error) {
      setData(data.filter(d => d.id !== item.id))
      router.refresh()
    }
  }

  const handleBulkDelete = async (items: Subscription[]) => {
    if (!confirm(`Are you sure you want to delete ${items.length} subscriptions?`)) return
    const ids = items.map(i => i.id)
    const { error } = await supabase.from('subscriptions').delete().in('id', ids)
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
        title="Subscriptions"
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
        title={editItem ? 'Edit Subscription' : 'Add Subscription'}
        fields={formFields}
        initialValues={editItem ? {
          email: editItem.email,
          plan: editItem.plan,
          status: editItem.status,
        } : { status: 'active' }}
      />

      <DetailModal
        isOpen={!!viewItem}
        onClose={() => setViewItem(null)}
        title="Subscription Details"
        data={viewItem}
        fields={detailFields}
      />
    </>
  )
}
