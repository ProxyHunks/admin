import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Users, ShoppingCart, Activity, FileText } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Fetch counts from various tables
  const [
    { count: usersCount },
    { count: ordersCount },
    { count: waitlistCount },
    { count: salesCount }
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('waitlist_entries').select('*', { count: 'exact', head: true }),
    supabase.from('sales_inquiries').select('*', { count: 'exact', head: true }),
  ])

  const stats = [
    { name: 'Total Users', value: usersCount || 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
    { name: 'Total Orders', value: ordersCount || 0, icon: ShoppingCart, color: 'text-orange', bg: 'bg-orange/10' },
    { name: 'Waitlist', value: waitlistCount || 0, icon: Activity, color: 'text-purple-600', bg: 'bg-purple-100' },
    { name: 'Sales Inquiries', value: salesCount || 0, icon: FileText, color: 'text-green-600', bg: 'bg-green-100' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 font-archivo">Dashboard Overview</h2>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white overflow-hidden shadow-sm rounded-xl border border-gray-100 p-6">
            <div className="flex items-center">
              <div className={`flex-shrink-0 p-3 rounded-lg ${stat.bg}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} aria-hidden="true" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">{stat.name}</dt>
                  <dd className="flex items-baseline">
                    <span className="text-2xl font-semibold text-gray-900">{stat.value}</span>
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity placeholder */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-100 p-6 mt-8">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
        <div className="flex flex-col items-center justify-center py-12 text-gray-500">
          <Activity className="h-12 w-12 text-gray-300 mb-3" />
          <p>No recent activity found.</p>
        </div>
      </div>
    </div>
  )
}
