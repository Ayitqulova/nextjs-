import Link from 'next/link'
import { getCurrentUser } from '@/lib/auth'
import { CartCount } from './CartCount'
import { LogoutButton } from './LogoutButton'

export async function Navbar() {
  const user = await getCurrentUser()

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-indigo-600">
            <span className="text-2xl">📚</span>
            <span>Kitob Dunyosi</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/books" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">
              Kitoblar
            </Link>
            {user && (
              <Link href="/orders" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">
                Buyurtmalar
              </Link>
            )}
            {user?.role === 'ADMIN' && (
              <Link href="/admin" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">
                Admin Panel
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-4">
            <Link href="/cart" className="relative p-2 text-gray-600 hover:text-indigo-600 transition-colors">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <CartCount />
            </Link>

            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.role === 'ADMIN' ? 'Admin' : 'Foydalanuvchi'}</p>
                </div>
                <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <LogoutButton />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="text-gray-600 hover:text-indigo-600 font-medium text-sm transition-colors">
                  Kirish
                </Link>
                <Link href="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors">
                  Ro'yxat
                </Link>
              </div>
            )}
          </div>
        </div>

        <nav className="md:hidden flex items-center gap-4 pb-3 text-sm overflow-x-auto">
          <Link href="/books" className="text-gray-600 hover:text-indigo-600 font-medium whitespace-nowrap">Kitoblar</Link>
          {user && <Link href="/orders" className="text-gray-600 hover:text-indigo-600 font-medium whitespace-nowrap">Buyurtmalar</Link>}
          {user?.role === 'ADMIN' && <Link href="/admin" className="text-gray-600 hover:text-indigo-600 font-medium whitespace-nowrap">Admin</Link>}
          {!user && <Link href="/login" className="text-gray-600 hover:text-indigo-600 font-medium whitespace-nowrap">Kirish</Link>}
        </nav>
      </div>
    </header>
  )
}
