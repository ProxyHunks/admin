'use client'

import { DataTable } from '@/components/ui/DataTable'
import { FormModal, FormField } from '@/components/ui/FormModal'
import { DetailModal } from '@/components/ui/DetailModal'
import { SalesInquiry } from '@/types'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { format } from 'date-fns'

const formFields: FormField[] = [
  { key: 'first_name', label: 'First Name', type: 'text', required: true, placeholder: 'John' },
  { key: 'last_name', label: 'Last Name', type: 'text', required: true, placeholder: 'Doe' },
  { key: 'email', label: 'Email', type: 'email', required: true, placeholder: 'john@example.com' },
  { key: 'company', label: 'Company', type: 'text', placeholder: 'Acme Inc.' },
  { key: 'team_size', label: 'Team Size', type: 'text', placeholder: '10-50' },
  { key: 'message', label: 'Message', type: 'textarea', placeholder: 'Inquiry details...' },
  { key: 'contacted', label: 'Contacted', type: 'checkbox', placeholder: 'Has been contacted' },
]

const detailFields = [
  { key: 'first_name', label: 'First Name' },
  { key: 'last_name', label: 'Last Name' },
  { key: 'email', label: 'Email' },
  { key: 'company', label: 'Company' },
  { key: 'team_size', label: 'Team Size' },
  { key: 'message', label: 'Message' },
  { key: 'contacted', label: 'Contacted', type: 'boolean' as const },
  { key: 'created_at', label: 'Date', type: 'date' as const },
]

export function SalesClient({ initialData }: { initialData: SalesInquiry[] }) {
  const [data, setData] = useState<SalesInquiry[]>(initialData)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<SalesInquiry | null>(null)
  const [viewItem, setViewItem] = useState<SalesInquiry | null>(null)
  const supabase = createClient()
  const router = useRouter()

  const handleToggleContacted = async (item: SalesInquiry) => {
    const { error } = await supabase
      .from('sales_inquiries')
      .update({ contacted: !item.contacted })
      .eq('id', item.id)
    
    if (!error) {
      setData(data.map(d => d.id === item.id ? { ...d, contacted: !item.contacted } : d))
      router.refresh()
    }
  }

  const columns = [
    { 
      key: 'name', 
      header: 'Name', 
      render: (item: SalesInquiry) => `${item.first_name} ${item.last_name}` 
    },
    { key: 'email', header: 'Email' },
    { key: 'company', header: 'Company', render: (item: SalesInquiry) => item.company || '-' },
    { key: 'team_size', header: 'Team Size', render: (item: SalesInquiry) => item.team_size || '-' },
    { 
      key: 'contacted', 
      header: 'Contacted', 
      render: (item: SalesInquiry) => (
        <button
          onClick={(e) => { e.stopPropagation(); handleToggleContacted(item) }}
          className={`px-3 py-1 rounded text-xs font-medium transition-colors ${item.contacted ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}
        >
          {item.contacted ? '✓ Yes' : 'No'}
        </button>
      ) 
    },
    { 
      key: 'created_at', 
      header: 'Date', 
      render: (item: SalesInquiry) => item.created_at ? format(new Date(item.created_at), 'MMM dd, yyyy') : '-' 
    },
  ]

  const handleCreate = async (formData: Record<string, any>) => {
    const { error } = await supabase.from('sales_inquiries').insert(formData)
    if (error) throw error
    const { data: newData } = await supabase.from('sales_inquiries').select('*').order('created_at', { ascending: false })
    if (newData) setData(newData)
    router.refresh()
  }

  const handleEdit = async (formData: Record<string, any>) => {
    if (!editItem) return
    const { error } = await supabase.from('sales_inquiries').update(formData).eq('id', editItem.id)
    if (error) throw error
    setData(data.map(d => d.id === editItem.id ? { ...d, ...formData } : d))
    router.refresh()
  }

  const handleDelete = async (item: SalesInquiry) => {
    if (!confirm('Are you sure you want to delete this entry?')) return
    const { error } = await supabase.from('sales_inquiries').delete().eq('id', item.id)
    if (!error) {
      setData(data.filter(d => d.id !== item.id))
      router.refresh()
    }
  }

  const handleBulkDelete = async (items: SalesInquiry[]) => {
    if (!confirm(`Are you sure you want to delete ${items.length} entries?`)) return
    const ids = items.map(i => i.id)
    const { error } = await supabase.from('sales_inquiries').delete().in('id', ids)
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
        title="Sales Inquiries"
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
        title={editItem ? 'Edit Sales Inquiry' : 'Add Sales Inquiry'}
        fields={formFields}
        initialValues={editItem ? {
          first_name: editItem.first_name,
          last_name: editItem.last_name,
          email: editItem.email,
          company: editItem.company,
          team_size: editItem.team_size,
          message: editItem.message,
          contacted: editItem.contacted,
        } : {}}
      />

      <DetailModal
        isOpen={!!viewItem}
        onClose={() => setViewItem(null)}
        title="Sales Inquiry Details"
        data={viewItem}
        fields={detailFields}
      />
    </>
  )
}
