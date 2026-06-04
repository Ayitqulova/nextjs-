import { prisma } from '@/lib/db'
import Link from 'next/link'

export default async function AdminDashboard() {
  const [totalBooks, totalOrders, totalUsers, recentOrders] = await Promise.all([
    prisma.book.count(),
    prisma.order.count(),
    prisma.user.count(),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true } }, items: { include: { book: { select: { title: true } } } } },
    }),
  ])

  const revenue = await prisma.order.aggregate({
    _sum: { total: true },
    where: { status: { not: 'CANCELLED' } },
  })

  const stats = [
    { label: 'Jami kitoblar', value: totalBooks, icon: '📚', color: 'bg-indigo-50 text-indigo-700', link: '/admin/books' },
    { label: 'Jami buyurtmalar', value: totalOrders, icon: '📦', color: 'bg-green-50 text-green-700', link: '/admin/orders' },
    { label: 'Foydalanuvchilar', value: totalUsers, icon: '👤', color: 'bg-purple-50 text-purple-700', link: '#' },
    { label: 'Umumiy daromad', value: `${(revenue._sum.total || 0).toLocaleString()} so'm`, icon: '💰', color: 'bg-amber-50 text-amber-700', link: '#' },
  ]

  const STATUS_LABELS: Record<string, string> = { PENDING: 'Kutilmoqda', PROCESSING: 'Jarayonda', SHIPPED: "Yo'lda", DELIVERED: 'Yetkazildi', CANCELLED: 'Bekor' }
  const STATUS_COLORS: Record<string, string> = { PENDING: 'bg-yellow-100 text-yellow-700', PROCESSING: 'bg-blue-100 text-blue-700', SHIPPED: 'bg-purple-100 text-purple-700', DELIVERED: 'bg-green-100 text-green-700', CANCELLED: 'bg-red-100 text-red-700' }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Kitob do'koningizning umumiy ko'rinishi</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map(stat => (
          <Link key={stat.label} href={stat.link} className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl text-2xl mb-4 ${stat.color}`}>
              {stat.icon}
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-gray-500 text-sm mt-1">{stat.label}</p>
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-bold text-gray-900">So'nggi buyurtmalar</h2>
          <Link href="/admin/orders" className="text-indigo-600 text-sm hover:underline">Barchasini ko'rish</Link>
        </div>
        <div className="divide-y divide-gray-100">
          {recentOrders.length === 0 ? (
            <p className="text-gray-400 text-center py-8">Hali buyurtma yo'q</p>
          ) : recentOrders.map(order => (
            <div key={order.id} className="px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">{order.user.name}</p>
                <p className="text-xs text-gray-400">{order.items.map(i => i.book.title).join(', ').substring(0, 60)}{order.items.length > 1 ? '...' : ''}</p>
              </div>
              <div className="flex items-center gap-4 text-right">
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_COLORS[order.status]}`}>{STATUS_LABELS[order.status]}</span>
                <span className="font-semibold text-gray-900">{order.total.toLocaleString()} so'm</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
