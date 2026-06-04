import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Tizimga kiring' }, { status: 401 })

    const orders = await prisma.order.findMany({
      where: { userId: user.id },
      include: { items: { include: { book: true } } },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(orders)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Server xatosi' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'Tizimga kiring' }, { status: 401 })

    const { items } = await request.json() as { items: { bookId: number; quantity: number }[] }

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Savatcha bo\'sh' }, { status: 400 })
    }

    const books = await prisma.book.findMany({ where: { id: { in: items.map(i => i.bookId) } } })

    for (const item of items) {
      const book = books.find(b => b.id === item.bookId)
      if (!book) return NextResponse.json({ error: `Kitob topilmadi (id: ${item.bookId})` }, { status: 404 })
      if (book.stock < item.quantity) return NextResponse.json({ error: `"${book.title}" kitobidan faqat ${book.stock} ta mavjud` }, { status: 400 })
    }

    const total = items.reduce((sum, item) => {
      const book = books.find(b => b.id === item.bookId)!
      return sum + book.price * item.quantity
    }, 0)

    const order = await prisma.$transaction(async tx => {
      const newOrder = await tx.order.create({
        data: {
          userId: user.id,
          total,
          status: 'PENDING',
          items: {
            create: items.map(item => ({
              bookId: item.bookId,
              quantity: item.quantity,
              price: books.find(b => b.id === item.bookId)!.price,
            })),
          },
        },
        include: { items: { include: { book: true } } },
      })

      for (const item of items) {
        await tx.book.update({
          where: { id: item.bookId },
          data: { stock: { decrement: item.quantity } },
        })
      }

      return newOrder
    })

    return NextResponse.json(order, { status: 201 })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Server xatosi' }, { status: 500 })
  }
}
