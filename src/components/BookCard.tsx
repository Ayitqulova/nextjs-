'use client'

import { useCart } from './CartContext'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

interface BookCardProps {
  book: {
    id: number
    title: string
    author: string
    price: number
    stock: number
    coverImage?: string | null
    description?: string | null
    category?: { name: string } | null
  }
}

const COVER_COLORS = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#3b82f6','#ec4899']

function getColor(id: number) {
  return COVER_COLORS[id % COVER_COLORS.length]
}

export function BookCard({ book }: BookCardProps) {
  const { addItem, items } = useCart()
  const router = useRouter()
  const inCart = items.some(i => i.id === book.id)
  const outOfStock = book.stock === 0

  async function handleAddToCart() {
    const res = await fetch('/api/auth/me')
    if (res.status === 401) {
      router.push('/login?from=/books')
      return
    }
    addItem({ id: book.id, title: book.title, author: book.author, price: book.price, coverImage: book.coverImage, stock: book.stock })
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      <div className="relative h-48 flex items-center justify-center" style={{ backgroundColor: getColor(book.id) }}>
        {book.coverImage ? (
          <Image src={book.coverImage} alt={book.title} fill className="object-cover" unoptimized />
        ) : (
          <div className="text-center px-4">
            <div className="text-white text-4xl mb-2">📚</div>
            <p className="text-white/80 text-sm font-medium line-clamp-2">{book.title}</p>
          </div>
        )}
        {book.category && (
          <span className="absolute top-3 left-3 bg-black/30 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
            {book.category.name}
          </span>
        )}
        {outOfStock && (
          <span className="absolute top-3 right-3 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
            Tugadi
          </span>
        )}
        {!outOfStock && book.stock < 10 && (
          <span className="absolute top-3 right-3 bg-amber-500 text-white text-xs px-2 py-1 rounded-full">
            {book.stock} ta qoldi
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-gray-900 line-clamp-2 leading-tight">{book.title}</h3>
        <p className="text-gray-500 text-sm mt-1">{book.author}</p>
        {book.description && (
          <p className="text-gray-400 text-xs mt-2 line-clamp-2">{book.description}</p>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between">
          <span className="text-indigo-600 font-bold text-lg">
            {book.price.toLocaleString()} so'm
          </span>
          <button
            onClick={handleAddToCart}
            disabled={outOfStock}
            className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
              outOfStock
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : inCart
                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95'
            }`}
          >
            {outOfStock ? 'Mavjud emas' : inCart ? '✓ Savatchada' : 'Savatchaga'}
          </button>
        </div>
      </div>
    </div>
  )
}
