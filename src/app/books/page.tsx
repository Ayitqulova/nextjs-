import { prisma } from '@/lib/db'
import { BookCard } from '@/components/BookCard'

interface SearchParams {
  category?: string
  search?: string
}

export default async function BooksPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { category, search } = await searchParams

  const [books, categories] = await Promise.all([
    prisma.book.findMany({
      where: {
        ...(category ? { category: { slug: category } } : {}),
        ...(search ? { OR: [{ title: { contains: search, mode: 'insensitive' } }, { author: { contains: search, mode: 'insensitive' } }] } : {}),
      },
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
  ])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Barcha Kitoblar</h1>
        <p className="text-gray-500 mt-1">{books.length} ta kitob topildi</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar - Filter */}
        <aside className="lg:w-56 shrink-0">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 sticky top-24">
            <h2 className="font-semibold text-gray-900 mb-4">Kategoriyalar</h2>
            <div className="space-y-1">
              <a
                href="/books"
                className={`block px-3 py-2 rounded-xl text-sm transition-colors ${!category ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                Barchasi
              </a>
              {categories.map(cat => (
                <a
                  key={cat.id}
                  href={`/books?category=${cat.slug}`}
                  className={`block px-3 py-2 rounded-xl text-sm transition-colors ${category === cat.slug ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  {cat.name}
                </a>
              ))}
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1">
          {/* Search */}
          <form method="GET" action="/books" className="mb-6">
            <div className="flex gap-3">
              <input
                name="search"
                defaultValue={search}
                placeholder="Kitob nomi yoki muallif bo'yicha qidiring..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
              {category && <input type="hidden" name="category" value={category} />}
              <button type="submit" className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors">
                Qidirish
              </button>
            </div>
          </form>

          {books.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-lg">Kitob topilmadi</p>
              <a href="/books" className="text-indigo-600 text-sm mt-2 inline-block hover:underline">Barcha kitoblarni ko'rish</a>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {books.map(book => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
