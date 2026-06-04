import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Ruxsat yo\'q' }, { status: 403 })

    const { id } = await params
    const { status } = await request.json()

    const validStatuses = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']
    if (!validStatuses.includes(status)) return NextResponse.json({ error: "Noto'g'ri status" }, { status: 400 })

    const order = await prisma.order.update({
      where: { id: parseInt(id) },
      data: { status },
      include: { user: { select: { name: true, email: true } }, items: { include: { book: { select: { title: true } } } } },
    })
    return NextResponse.json(order)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Server xatosi' }, { status: 500 })
  }
}
