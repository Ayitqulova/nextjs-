import { prisma } from '@/lib/db'
import { AdminOrderStatus } from './AdminOrderStatus'

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  PENDING:    { label: 'Kutilmoqda',    color: 'bg-yellow-100 text-yellow-700' },
  PROCESSING: { label: 'Jarayonda',     color: 'bg-blue-100 text-blue-700' },
  SHIPPED:    { label: "Yo'lda",         color: 'bg-purple-100 text-purple-700' },
  DELIVERED:  { label: 'Yetkazildi',    color: 'bg-green-100 text-green-700' },
  CANCELLED:  { label: 'Bekor qilindi', color: 'bg-red-100 text-red-700' },
}

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: {
      user: { select: { name: true, email: true } },
      items: { include: { book: { select: { title: true } } } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Barcha buyurtmalar</h1>
        <p className="text-gray-500 mt-1">{orders.length} ta buyurtma</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">#</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Mijoz</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Kitoblar</th>
                <th className="text-right px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Summa</th>
                <th className="text-center px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="text-right px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Sana</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-gray-400 py-12">Hali buyurtma yo'q</td></tr>
              ) : orders.map(order => {
                const status = STATUS_CONFIG[order.status]
                return (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-500 font-mono">#{order.id}</td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-900">{order.user.name}</p>
                      <p className="text-xs text-gray-400">{order.user.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-700 max-w-xs truncate">
                        {order.items.map(i => `${i.book.title} ×${i.quantity}`).join(', ')}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-right font-semibold text-gray-900">
                      {order.total.toLocaleString()} so'm
                    </td>
                    <td className="px-6 py-4 text-center">
                      <AdminOrderStatus orderId={order.id} currentStatus={order.status} statusConfig={STATUS_CONFIG} />
                    </td>
                    <td className="px-6 py-4 text-right text-xs text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString('uz-UZ')}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
