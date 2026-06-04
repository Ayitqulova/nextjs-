import { getCurrentUser } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { redirect } from 'next/navigation'
import Link from 'next/link'

const STATUS_CONFIG = {
  PENDING:    { label: 'Kutilmoqda',   color: 'bg-yellow-100 text-yellow-700' },
  PROCESSING: { label: 'Jarayonda',    color: 'bg-blue-100 text-blue-700' },
  SHIPPED:    { label: 'Yo\'lda',       color: 'bg-purple-100 text-purple-700' },
  DELIVERED:  { label: 'Yetkazildi',   color: 'bg-green-100 text-green-700' },
  CANCELLED:  { label: 'Bekor qilindi', color: 'bg-red-100 text-red-700' },
}

export default async function OrdersPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: { include: { book: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Mening buyurtmalarim</h1>
        <p className="text-gray-500 mt-1">{orders.length} ta buyurtma</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
          <div className="text-6xl mb-4">📦</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Hali buyurtma yo'q</h2>
          <p className="text-gray-500 mb-8">Kitob sotib olib, birinchi buyurtmangizni bering</p>
          <Link href="/books" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors">
            Kitoblarni ko'rish
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map(order => {
            const status = STATUS_CONFIG[order.status]
            return (
              <div key={order.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 flex items-center justify-between border-b border-gray-100">
                  <div>
                    <p className="text-sm text-gray-500">Buyurtma #{order.id}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{new Date(order.createdAt).toLocaleDateString('uz-UZ', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-xs font-medium px-3 py-1.5 rounded-full ${status.color}`}>{status.label}</span>
                    <span className="font-bold text-indigo-600">{order.total.toLocaleString()} so'm</span>
                  </div>
                </div>
                <div className="px-6 py-4 space-y-2">
                  {order.items.map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-700">{item.book.title} × {item.quantity}</span>
                      <span className="text-gray-500">{(item.price * item.quantity).toLocaleString()} so'm</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
