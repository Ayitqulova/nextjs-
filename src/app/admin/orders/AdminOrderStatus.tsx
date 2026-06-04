'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const STATUSES = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const
type OrderStatus = typeof STATUSES[number]

interface StatusConfig { label: string; color: string }

export function AdminOrderStatus({
  orderId,
  currentStatus,
  statusConfig,
}: {
  orderId: number
  currentStatus: OrderStatus
  statusConfig: Record<string, StatusConfig>
}) {
  const router = useRouter()
  const [status, setStatus] = useState<OrderStatus>(currentStatus)
  const [loading, setLoading] = useState(false)

  async function handleChange(newStatus: OrderStatus) {
    if (newStatus === status) return
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        setStatus(newStatus)
        router.refresh()
      }
    } finally {
      setLoading(false)
    }
  }

  const config = statusConfig[status]

  return (
    <div className="relative inline-block">
      <select
        value={status}
        onChange={e => handleChange(e.target.value as OrderStatus)}
        disabled={loading}
        className={`text-xs font-medium px-3 py-1.5 rounded-full border-0 cursor-pointer appearance-none pr-6 ${config.color} disabled:opacity-60`}
      >
        {STATUSES.map(s => (
          <option key={s} value={s}>{statusConfig[s].label}</option>
        ))}
      </select>
    </div>
  )
}
