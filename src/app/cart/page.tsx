'use client'

import { useCart } from '@/components/CartContext'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Image from 'next/image'

const COVER_COLORS = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#3b82f6','#ec4899']

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, total, count } = useCart()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleOrder() {
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: items.map(i => ({ bookId: i.id, quantity: i.quantity })) }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      clearCart()
      router.push('/orders')
    } catch {
      setError('Xatolik yuz berdi. Qayta urinib ko\'ring.')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="text-7xl mb-6">🛒</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">Savatchangiz bo'sh</h1>
        <p className="text-gray-500 mb-8">Kitoblarni ko'rib, yoqqanini savatchaga qo'shing</p>
        <Link href="/books" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors">
          Kitoblarni ko'rish
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Savatcha</h1>
        <span className="text-gray-500">{count} ta kitob</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items list */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => (
            <div key={item.id} className="bg-white rounded-2xl border border-gray-200 p-5 flex gap-4">
              <div
                className="w-16 h-20 rounded-xl flex-shrink-0 flex items-center justify-center text-2xl"
                style={{ backgroundColor: COVER_COLORS[item.id % COVER_COLORS.length] }}
              >
                {item.coverImage ? (
                  <Image src={item.coverImage} alt={item.title} width={64} height={80} className="rounded-xl object-cover w-full h-full" unoptimized />
                ) : '📚'}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">{item.title}</h3>
                <p className="text-gray-500 text-sm">{item.author}</p>
                <p className="text-indigo-600 font-bold mt-1">{item.price.toLocaleString()} so'm</p>
              </div>

              <div className="flex flex-col items-end gap-3">
                <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-2 py-1">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-900 font-bold">−</button>
                  <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-900 font-bold">+</button>
                </div>
                <p className="text-sm font-semibold text-gray-900">{(item.price * item.quantity).toLocaleString()} so'm</p>
              </div>
            </div>
          ))}
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 sticky top-24">
            <h2 className="font-bold text-gray-900 text-lg mb-5">Buyurtma xulosasi</h2>

            <div className="space-y-3 mb-5">
              {items.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-600 truncate flex-1 mr-2">{item.title} × {item.quantity}</span>
                  <span className="font-medium text-gray-900 whitespace-nowrap">{(item.price * item.quantity).toLocaleString()} so'm</span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-200 pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-900">Jami:</span>
                <span className="text-xl font-bold text-indigo-600">{total.toLocaleString()} so'm</span>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">
                {error}
              </div>
            )}

            <button
              onClick={handleOrder}
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Buyurtma berilmoqda...' : 'Buyurtma berish'}
            </button>

            <button onClick={clearCart} className="w-full mt-3 text-gray-400 hover:text-red-500 text-sm transition-colors py-2">
              Savatchani tozalash
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
