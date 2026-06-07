'use client'

import { DataTable } from '@/components/ui/DataTable'
import { FormModal, FormField } from '@/components/ui/FormModal'
import { DetailModal } from '@/components/ui/DetailModal'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { format } from 'date-fns'

interface ProductWithCategory {
  id: string
  name: string
  description: string | null
  price: number
  category_id: string | null
  stock: number | null
  images: string[] | null
  created_at: string | null
  updated_at: string | null
  categories?: { name: string } | null
}

const detailFields = [
  { key: 'name', label: 'Name' },
  { key: 'description', label: 'Description' },
  { key: 'price', label: 'Price' },
  { key: 'stock', label: 'Stock' },
  { key: 'images', label: 'Images', type: 'list' as const },
  { key: 'created_at', label: 'Created', type: 'date' as const },
  { key: 'updated_at', label: 'Updated', type: 'date' as const },
]

export function ProductsClient({ initialData, categories }: { initialData: ProductWithCategory[], categories: { id: string; name: string }[] }) {
  const [data, setData] = useState<ProductWithCategory[]>(initialData)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<ProductWithCategory | null>(null)
  const [viewItem, setViewItem] = useState<ProductWithCategory | null>(null)
  const supabase = createClient()
  const router = useRouter()

  const formFields: FormField[] = [
    { key: 'name', label: 'Product Name', type: 'text', required: true, placeholder: 'Product name' },
    { key: 'description', label: 'Description', type: 'textarea', placeholder: 'Product description...' },
    { key: 'price', label: 'Price ($)', type: 'number', required: true, placeholder: '29.99' },
    { key: 'stock', label: 'Stock', type: 'number', placeholder: '100' },
    { key: 'category_id', label: 'Category', type: 'select', options: categories.map(c => ({ value: c.id, label: c.name })) },
  ]

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'category', header: 'Category', render: (item: ProductWithCategory) => item.categories?.name || '-' },
    { key: 'price', header: 'Price', render: (item: ProductWithCategory) => `$${Number(item.price).toFixed(2)}` },
    { key: 'stock', header: 'Stock', render: (item: ProductWithCategory) => item.stock ?? 0 },
    { 
      key: 'created_at', 
      header: 'Created', 
      render: (item: ProductWithCategory) => item.created_at ? format(new Date(item.created_at), 'MMM dd, yyyy') : '-' 
    },
  ]

  const handleCreate = async (formData: Record<string, any>) => {
    const payload = { ...formData, price: Number(formData.price), stock: Number(formData.stock || 0) }
    if (!payload.category_id) delete payload.category_id
    const { error } = await supabase.from('products').insert(payload)
    if (error) throw error
    const { data: newData } = await supabase.from('products').select('*, categories(name)').order('created_at', { ascending: false })
    if (newData) setData(newData)
    router.refresh()
  }

  const handleEdit = async (formData: Record<string, any>) => {
    if (!editItem) return
    const payload = { ...formData, price: Number(formData.price), stock: Number(formData.stock || 0) }
    if (!payload.category_id) payload.category_id = null
    const { error } = await supabase.from('products').update(payload).eq('id', editItem.id)
    if (error) throw error
    const { data: newData } = await supabase.from('products').select('*, categories(name)').order('created_at', { ascending: false })
    if (newData) setData(newData)
    router.refresh()
  }

  const handleDelete = async (item: ProductWithCategory) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    const { error } = await supabase.from('products').delete().eq('id', item.id)
    if (!error) {
      setData(data.filter(d => d.id !== item.id))
      router.refresh()
    }
  }

  const handleBulkDelete = async (items: ProductWithCategory[]) => {
    if (!confirm(`Are you sure you want to delete ${items.length} products?`)) return
    const ids = items.map(i => i.id)
    const { error } = await supabase.from('products').delete().in('id', ids)
    if (!error) {
      setData(data.filter(d => !ids.includes(d.id)))
      router.refresh()
    }
  }

  const viewDetailFields = [
    ...detailFields.slice(0, 1),
    { key: 'category_name', label: 'Category' },
    ...detailFields.slice(1),
  ]

  return (
    <>
      <DataTable 
        data={data} 
        columns={columns} 
        searchKey="name"
        title="Products"
        onCreate={() => setShowForm(true)}
        onView={(item) => setViewItem({ ...item, category_name: item.categories?.name || '-' } as any)}
        onEdit={(item) => { setEditItem(item); setShowForm(true) }}
        onDelete={handleDelete}
        onBulkDelete={handleBulkDelete}
      />

      <FormModal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditItem(null) }}
        onSubmit={editItem ? handleEdit : handleCreate}
        title={editItem ? 'Edit Product' : 'Add Product'}
        fields={formFields}
        initialValues={editItem ? {
          name: editItem.name,
          description: editItem.description,
          price: editItem.price,
          stock: editItem.stock,
          category_id: editItem.category_id,
        } : {}}
      />

      <DetailModal
        isOpen={!!viewItem}
        onClose={() => setViewItem(null)}
        title="Product Details"
        data={viewItem}
        fields={viewDetailFields}
      />
    </>
  )
}
