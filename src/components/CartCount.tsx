'use client'

import { useCart } from './CartContext'

export function CartCount() {
  const { count } = useCart()
  if (count === 0) return null
  return (
    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
      {count > 99 ? '99+' : count}
    </span>
  )
}
