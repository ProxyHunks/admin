'use client'

import { DataTable } from '@/components/ui/DataTable'
import { FormModal, FormField } from '@/components/ui/FormModal'
import { DetailModal } from '@/components/ui/DetailModal'
import { Feedback } from '@/types'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { format } from 'date-fns'

const formFields: FormField[] = [
  { key: 'email', label: 'Email', type: 'email', placeholder: 'user@example.com' },
  { key: 'feedback_type', label: 'Feedback Type', type: 'select', options: [
    { value: 'bug', label: 'Bug Report' },
    { value: 'feature', label: 'Feature Request' },
    { value: 'improvement', label: 'Improvement' },
    { value: 'praise', label: 'Praise' },
    { value: 'other', label: 'Other' },
  ]},
  { key: 'feedback', label: 'Feedback', type: 'textarea', required: true, placeholder: 'Feedback content...' },
  { key: 'reviewed', label: 'Reviewed', type: 'checkbox', placeholder: 'Mark as reviewed' },
]

const detailFields = [
  { key: 'email', label: 'Email' },
  { key: 'feedback_type', label: 'Type' },
  { key: 'feedback', label: 'Feedback' },
  { key: 'reviewed', label: 'Reviewed', type: 'boolean' as const },
  { key: 'attachments', label: 'Attachments', type: 'list' as const },
  { key: 'created_at', label: 'Submitted', type: 'date' as const },
]

export function FeedbackClient({ initialData }: { initialData: Feedback[] }) {
  const [data, setData] = useState<Feedback[]>(initialData)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<Feedback | null>(null)
  const [viewItem, setViewItem] = useState<Feedback | null>(null)
  const supabase = createClient()
  const router = useRouter()

  const handleToggleReviewed = async (item: Feedback) => {
    const { error } = await supabase
      .from('feedback')
      .update({ reviewed: !item.reviewed })
      .eq('id', item.id)
    
    if (!error) {
      setData(data.map(d => d.id === item.id ? { ...d, reviewed: !item.reviewed } : d))
      router.refresh()
    }
  }

  const columns = [
    { key: 'email', header: 'Email', render: (item: Feedback) => item.email || '-' },
    { key: 'feedback_type', header: 'Type', render: (item: Feedback) => (
      <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded text-xs font-medium">
        {item.feedback_type || 'General'}
      </span>
    )},
    { key: 'feedback', header: 'Feedback', render: (item: Feedback) => (
      <span className="block max-w-[300px] truncate">{item.feedback}</span>
    )},
    { 
      key: 'reviewed', 
      header: 'Reviewed', 
      render: (item: Feedback) => (
        <button
          onClick={(e) => { e.stopPropagation(); handleToggleReviewed(item) }}
          className={`px-3 py-1 rounded text-xs font-medium transition-colors ${item.reviewed ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}
        >
          {item.reviewed ? '✓ Reviewed' : 'Pending'}
        </button>
      ) 
    },
    { 
      key: 'created_at', 
      header: 'Date', 
      render: (item: Feedback) => item.created_at ? format(new Date(item.created_at), 'MMM dd, yyyy') : '-' 
    },
  ]

  const handleCreate = async (formData: Record<string, any>) => {
    const { error } = await supabase.from('feedback').insert(formData)
    if (error) throw error
    const { data: newData } = await supabase.from('feedback').select('*').order('created_at', { ascending: false })
    if (newData) setData(newData)
    router.refresh()
  }

  const handleEdit = async (formData: Record<string, any>) => {
    if (!editItem) return
    const { error } = await supabase.from('feedback').update(formData).eq('id', editItem.id)
    if (error) throw error
    setData(data.map(d => d.id === editItem.id ? { ...d, ...formData } : d))
    router.refresh()
  }

  const handleDelete = async (item: Feedback) => {
    if (!confirm('Are you sure you want to delete this feedback?')) return
    const { error } = await supabase.from('feedback').delete().eq('id', item.id)
    if (!error) {
      setData(data.filter(d => d.id !== item.id))
      router.refresh()
    }
  }

  const handleBulkDelete = async (items: Feedback[]) => {
    if (!confirm(`Are you sure you want to delete ${items.length} feedback entries?`)) return
    const ids = items.map(i => i.id)
    const { error } = await supabase.from('feedback').delete().in('id', ids)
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
        title="Feedback"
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
        title={editItem ? 'Edit Feedback' : 'Add Feedback'}
        fields={formFields}
        initialValues={editItem ? {
          email: editItem.email,
          feedback_type: editItem.feedback_type,
          feedback: editItem.feedback,
          reviewed: editItem.reviewed,
        } : {}}
      />

      <DetailModal
        isOpen={!!viewItem}
        onClose={() => setViewItem(null)}
        title="Feedback Details"
        data={viewItem}
        fields={detailFields}
      />
    </>
  )
}
