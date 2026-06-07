'use client'

import { DataTable } from '@/components/ui/DataTable'
import { FormModal, FormField } from '@/components/ui/FormModal'
import { DetailModal } from '@/components/ui/DetailModal'
import { SupportTicket } from '@/types'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { format } from 'date-fns'

const statusColors: Record<string, string> = {
  open: 'bg-red-100 text-red-800',
  in_progress: 'bg-blue-100 text-blue-800',
  resolved: 'bg-green-100 text-green-800',
  closed: 'bg-gray-100 text-gray-800',
}

const formFields: FormField[] = [
  { key: 'email', label: 'Email', type: 'email', required: true, placeholder: 'user@example.com' },
  { key: 'subject', label: 'Subject', type: 'text', placeholder: 'Brief description' },
  { key: 'issue_type', label: 'Issue Type', type: 'select', options: [
    { value: 'bug', label: 'Bug Report' },
    { value: 'feature', label: 'Feature Request' },
    { value: 'billing', label: 'Billing' },
    { value: 'account', label: 'Account' },
    { value: 'other', label: 'Other' },
  ]},
  { key: 'details', label: 'Details', type: 'textarea', placeholder: 'Describe the issue in detail...' },
  { key: 'status', label: 'Status', type: 'select', options: [
    { value: 'open', label: 'Open' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'resolved', label: 'Resolved' },
    { value: 'closed', label: 'Closed' },
  ]},
]

const detailFields = [
  { key: 'email', label: 'Email' },
  { key: 'subject', label: 'Subject' },
  { key: 'issue_type', label: 'Issue Type' },
  { key: 'status', label: 'Status', type: 'badge' as const, badgeColors: statusColors },
  { key: 'details', label: 'Details' },
  { key: 'attachments', label: 'Attachments', type: 'list' as const },
  { key: 'created_at', label: 'Created', type: 'date' as const },
  { key: 'updated_at', label: 'Updated', type: 'date' as const },
]

export function SupportClient({ initialData }: { initialData: SupportTicket[] }) {
  const [data, setData] = useState<SupportTicket[]>(initialData)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<SupportTicket | null>(null)
  const [viewItem, setViewItem] = useState<SupportTicket | null>(null)
  const supabase = createClient()
  const router = useRouter()

  const handleUpdateStatus = async (item: SupportTicket, newStatus: string) => {
    const { error } = await supabase
      .from('support_tickets')
      .update({ status: newStatus })
      .eq('id', item.id)
    
    if (!error) {
      setData(data.map(d => d.id === item.id ? { ...d, status: newStatus } : d))
      router.refresh()
    }
  }

  const columns = [
    { key: 'email', header: 'Email' },
    { key: 'subject', header: 'Subject' },
    { key: 'issue_type', header: 'Issue Type', render: (item: SupportTicket) => item.issue_type || '-' },
    { 
      key: 'status', 
      header: 'Status', 
      render: (item: SupportTicket) => (
        <select
          value={item.status || 'open'}
          onChange={(e) => { e.stopPropagation(); handleUpdateStatus(item, e.target.value) }}
          className={`px-2 py-1 rounded text-xs font-medium focus:outline-none cursor-pointer ${statusColors[item.status || 'open']}`}
        >
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      ) 
    },
    { 
      key: 'created_at', 
      header: 'Date', 
      render: (item: SupportTicket) => item.created_at ? format(new Date(item.created_at), 'MMM dd, yyyy') : '-' 
    },
  ]

  const handleCreate = async (formData: Record<string, any>) => {
    const { error } = await supabase.from('support_tickets').insert(formData)
    if (error) throw error
    const { data: newData } = await supabase.from('support_tickets').select('*').order('created_at', { ascending: false })
    if (newData) setData(newData)
    router.refresh()
  }

  const handleEdit = async (formData: Record<string, any>) => {
    if (!editItem) return
    const { error } = await supabase.from('support_tickets').update(formData).eq('id', editItem.id)
    if (error) throw error
    setData(data.map(d => d.id === editItem.id ? { ...d, ...formData } : d))
    router.refresh()
  }

  const handleDelete = async (item: SupportTicket) => {
    if (!confirm('Are you sure you want to delete this ticket?')) return
    const { error } = await supabase.from('support_tickets').delete().eq('id', item.id)
    if (!error) {
      setData(data.filter(d => d.id !== item.id))
      router.refresh()
    }
  }

  const handleBulkDelete = async (items: SupportTicket[]) => {
    if (!confirm(`Are you sure you want to delete ${items.length} tickets?`)) return
    const ids = items.map(i => i.id)
    const { error } = await supabase.from('support_tickets').delete().in('id', ids)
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
        title="Support Tickets"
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
        title={editItem ? 'Edit Support Ticket' : 'Create Support Ticket'}
        fields={formFields}
        initialValues={editItem ? {
          email: editItem.email,
          subject: editItem.subject,
          issue_type: editItem.issue_type,
          details: editItem.details,
          status: editItem.status,
        } : { status: 'open' }}
      />

      <DetailModal
        isOpen={!!viewItem}
        onClose={() => setViewItem(null)}
        title="Support Ticket Details"
        data={viewItem}
        fields={detailFields}
      />
    </>
  )
}
