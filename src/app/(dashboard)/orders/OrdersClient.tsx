'use client'

import { DataTable } from '@/components/ui/DataTable'
import { FormModal, FormField } from '@/components/ui/FormModal'
import { DetailModal } from '@/components/ui/DetailModal'
import { Order } from '@/types'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { format } from 'date-fns'

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

const formFields: FormField[] = [
  { key: 'user_id', label: 'User ID', type: 'text', required: true, placeholder: 'UUID of user' },
  { key: 'total_amount', label: 'Total Amount ($)', type: 'number', required: true, placeholder: '99.99' },
  { key: 'status', label: 'Status', type: 'select', options: [
    { value: 'pending', label: 'Pending' },
    { value: 'processing', label: 'Processing' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ]},
]

const detailFields = [
  { key: 'id', label: 'Order ID' },
  { key: 'user_id', label: 'User ID' },
  { key: 'total_amount', label: 'Total Amount' },
  { key: 'status', label: 'Status', type: 'badge' as const, badgeColors: statusColors },
  { key: 'created_at', label: 'Created', type: 'date' as const },
  { key: 'updated_at', label: 'Updated', type: 'date' as const },
]

export function OrdersClient({ initialData }: { initialData: Order[] }) {
  const [data, setData] = useState<Order[]>(initialData)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<Order | null>(null)
  const [viewItem, setViewItem] = useState<Order | null>(null)
  const supabase = createClient()
  const router = useRouter()

  const handleUpdateStatus = async (item: Order, newStatus: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', item.id)
    
    if (!error) {
      setData(data.map(d => d.id === item.id ? { ...d, status: newStatus } : d))
      router.refresh()
    }
  }

  const columns = [
    { key: 'id', header: 'Order ID', render: (item: Order) => String(item.id).substring(0, 8) + '...' },
    { key: 'total_amount', header: 'Total', render: (item: Order) => `$${Number(item.total_amount).toFixed(2)}` },
    { 
      key: 'status', 
      header: 'Status', 
      render: (item: Order) => (
        <select
          value={item.status || 'pending'}
          onChange={(e) => { e.stopPropagation(); handleUpdateStatus(item, e.target.value) }}
          className={`px-2 py-1 rounded text-xs font-medium focus:outline-none cursor-pointer ${statusColors[item.status || 'pending']}`}
        >
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      )
    },
    { key: 'created_at', header: 'Date', render: (item: Order) => item.created_at ? format(new Date(item.created_at), 'MMM dd, yyyy') : '-' },
  ]

  const handleCreate = async (formData: Record<string, any>) => {
    const payload = { ...formData, total_amount: Number(formData.total_amount) }
    const { error } = await supabase.from('orders').insert(payload)
    if (error) throw error
    const { data: newData } = await supabase.from('orders').select('*').order('created_at', { ascending: false })
    if (newData) setData(newData)
    router.refresh()
  }

  const handleEdit = async (formData: Record<string, any>) => {
    if (!editItem) return
    const payload = { ...formData, total_amount: Number(formData.total_amount) }
    const { error } = await supabase.from('orders').update(payload).eq('id', editItem.id)
    if (error) throw error
    setData(data.map(d => d.id === editItem.id ? { ...d, ...payload } : d))
    router.refresh()
  }

  const handleDelete = async (item: Order) => {
    if (!confirm('Are you sure you want to delete this order?')) return
    const { error } = await supabase.from('orders').delete().eq('id', item.id)
    if (!error) {
      setData(data.filter(d => d.id !== item.id))
      router.refresh()
    }
  }

  const handleBulkDelete = async (items: Order[]) => {
    if (!confirm(`Are you sure you want to delete ${items.length} orders?`)) return
    const ids = items.map(i => i.id)
    const { error } = await supabase.from('orders').delete().in('id', ids)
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
        searchKey="id"
        title="Orders"
        onCreate={() => setShowForm(true)}
        onView={(item) => setViewItem({ ...item, total_amount: `$${Number(item.total_amount).toFixed(2)}` } as any)}
        onEdit={(item) => { setEditItem(item); setShowForm(true) }}
        onDelete={handleDelete}
        onBulkDelete={handleBulkDelete}
      />

      <FormModal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditItem(null) }}
        onSubmit={editItem ? handleEdit : handleCreate}
        title={editItem ? 'Edit Order' : 'Create Order'}
        fields={editItem 
          ? formFields.map(f => f.key === 'user_id' ? { ...f, disabled: true } : f)
          : formFields
        }
        initialValues={editItem ? {
          user_id: editItem.user_id,
          total_amount: editItem.total_amount,
          status: editItem.status,
        } : { status: 'pending' }}
      />

      <DetailModal
        isOpen={!!viewItem}
        onClose={() => setViewItem(null)}
        title="Order Details"
        data={viewItem}
        fields={detailFields}
      />
    </>
  )
}
