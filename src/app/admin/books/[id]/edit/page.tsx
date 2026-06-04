import { prisma } from '@/lib/db'
import { BookForm } from '../../BookForm'
import { notFound } from 'next/navigation'

export default async function EditBookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [book, categories] = await Promise.all([
    prisma.book.findUnique({ where: { id: parseInt(id) } }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
  ])
  if (!book) notFound()

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Kitobni tahrirlash</h1>
        <p className="text-gray-500 mt-1">{book.title}</p>
      </div>
      <BookForm categories={categories} book={book} />
    </div>
  )
}
