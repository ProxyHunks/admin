import { createClient } from '@/lib/supabase/server'
import { CategoriesClient } from './CategoriesClient'

export const dynamic = 'force-dynamic'

export default async function CategoriesPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.from('categories').select('*, products(id)').order('name')

  if (error) {
    console.error('Error fetching categories:', error)
  }

  // Transform to include product count
  const categoriesWithCount = (data || []).map(cat => ({
    ...cat,
    product_count: Array.isArray(cat.products) ? cat.products.length : 0,
    products: undefined,
  }))

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-charcoal font-archivo">Categories</h2>
      </div>
      <CategoriesClient initialData={categoriesWithCount} />
    </div>
  )
}
