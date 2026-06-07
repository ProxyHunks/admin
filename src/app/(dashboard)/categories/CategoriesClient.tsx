'use client'

import { DataTable } from '@/components/ui/DataTable'
import { FormModal, FormField } from '@/components/ui/FormModal'
import { DetailModal } from '@/components/ui/DetailModal'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { format } from 'date-fns'

interface CategoryWithCount {
  id: string
  name: string
  description: string | null
  created_at: string | null
  product_count: number
}

const formFields: FormField[] = [
  { key: 'name', label: 'Category Name', type: 'text', required: true, placeholder: 'e.g. Electronics' },
  { key: 'description', label: 'Description', type: 'textarea', placeholder: 'Category description...' },
]

const detailFields = [
  { key: 'name', label: 'Name' },
  { key: 'description', label: 'Description' },
  { key: 'product_count', label: 'Products Using This Category' },
  { key: 'created_at', label: 'Created', type: 'date' as const },
]

export function CategoriesClient({ initialData }: { initialData: CategoryWithCount[] }) {
  const [data, setData] = useState<CategoryWithCount[]>(initialData)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<CategoryWithCount | null>(null)
  const [viewItem, setViewItem] = useState<CategoryWithCount | null>(null)
  const supabase = createClient()
  const router = useRouter()

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'description', header: 'Description', render: (item: CategoryWithCount) => (
      <span className="block max-w-[300px] truncate">{item.description || '-'}</span>
    )},
    { key: 'product_count', header: 'Products', render: (item: CategoryWithCount) => (
      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium">
        {item.product_count} products
      </span>
    )},
    { 
      key: 'created_at', 
      header: 'Created', 
      render: (item: CategoryWithCount) => item.created_at ? format(new Date(item.created_at), 'MMM dd, yyyy') : '-' 
    },
  ]

  const refreshData = async () => {
    const { data: cats } = await supabase.from('categories').select('*, products(id)').order('name')
    if (cats) {
      setData(cats.map(cat => ({
        ...cat,
        product_count: Array.isArray(cat.products) ? cat.products.length : 0,
        products: undefined,
      })))
    }
  }

  const handleCreate = async (formData: Record<string, any>) => {
    const { error } = await supabase.from('categories').insert(formData)
    if (error) throw error
    await refreshData()
    router.refresh()
  }

  const handleEdit = async (formData: Record<string, any>) => {
    if (!editItem) return
    const { error } = await supabase.from('categories').update(formData).eq('id', editItem.id)
    if (error) throw error
    await refreshData()
    router.refresh()
  }

  const handleDelete = async (item: CategoryWithCount) => {
    if (item.product_count > 0) {
      if (!confirm(`This category has ${item.product_count} products linked to it. Products will lose their category assignment. Continue?`)) return
    } else {
      if (!confirm('Are you sure you want to delete this category?')) return
    }
    const { error } = await supabase.from('categories').delete().eq('id', item.id)
    if (!error) {
      setData(data.filter(d => d.id !== item.id))
      router.refresh()
    }
  }

  const handleBulkDelete = async (items: CategoryWithCount[]) => {
    const withProducts = items.filter(i => i.product_count > 0)
    const msg = withProducts.length > 0 
      ? `${withProducts.length} of these categories have linked products. Are you sure you want to delete ${items.length} categories?`
      : `Are you sure you want to delete ${items.length} categories?`
    if (!confirm(msg)) return
    const ids = items.map(i => i.id)
    const { error } = await supabase.from('categories').delete().in('id', ids)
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
        searchKey="name"
        title="Categories"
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
        title={editItem ? 'Edit Category' : 'Add Category'}
        fields={formFields}
        initialValues={editItem ? {
          name: editItem.name,
          description: editItem.description,
        } : {}}
      />

      <DetailModal
        isOpen={!!viewItem}
        onClose={() => setViewItem(null)}
        title="Category Details"
        data={viewItem}
        fields={detailFields}
      />
    </>
  )
}
