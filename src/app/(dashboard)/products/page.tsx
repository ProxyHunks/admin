import { createClient } from '@/lib/supabase/server'
import { ProductsClient } from './ProductsClient'

export const dynamic = 'force-dynamic'

export default async function ProductsPage() {
  const supabase = await createClient()
  
  const [productsRes, categoriesRes] = await Promise.all([
    supabase.from('products').select('*, categories(name)').order('created_at', { ascending: false }),
    supabase.from('categories').select('id, name').order('name'),
  ])

  if (productsRes.error) {
    console.error('Error fetching products:', productsRes.error)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-charcoal font-archivo">Products</h2>
      </div>
      <ProductsClient 
        initialData={productsRes.data as any[] || []} 
        categories={categoriesRes.data || []}
      />
    </div>
  )
}
