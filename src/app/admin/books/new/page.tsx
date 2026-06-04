import { prisma } from '@/lib/db'
import { BookForm } from '../BookForm'

export default async function NewBookPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } })
  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Yangi kitob qo'shish</h1>
        <p className="text-gray-500 mt-1">Do'konga yangi kitob qo'shing</p>
      </div>
      <BookForm categories={categories} />
    </div>
  )
}
