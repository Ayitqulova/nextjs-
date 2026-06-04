import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const book = await prisma.book.findUnique({ where: { id: parseInt(id) }, include: { category: true } })
  if (!book) return NextResponse.json({ error: 'Kitob topilmadi' }, { status: 404 })
  return NextResponse.json(book)
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Ruxsat yo\'q' }, { status: 403 })

    const { id } = await params
    const body = await request.json()
    const { title, author, price, description, stock, categoryId, coverImage } = body

    const book = await prisma.book.update({
      where: { id: parseInt(id) },
      data: {
        title, author, description: description || null,
        price: parseFloat(price),
        stock: parseInt(stock) || 0,
        categoryId: categoryId ? parseInt(categoryId) : null,
        coverImage: coverImage || null,
      },
      include: { category: true },
    })
    return NextResponse.json(book)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Server xatosi' }, { status: 500 })
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Ruxsat yo\'q' }, { status: 403 })

    const { id } = await params
    await prisma.orderItem.deleteMany({ where: { bookId: parseInt(id) } })
    await prisma.book.delete({ where: { id: parseInt(id) } })
    return NextResponse.json({ success: true })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Server xatosi' }, { status: 500 })
  }
}
