import type { Metadata } from 'next'
import './globals.css'
import { CartProvider } from '@/components/CartContext'
import { Navbar } from '@/components/Navbar'

export const metadata: Metadata = {
  title: 'Kitob Dunyosi — Online Kitob Do\'koni',
  description: 'O\'zbekistoning eng yaxshi online kitob do\'koni',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz">
      <body suppressHydrationWarning className="min-h-screen bg-gray-50 flex flex-col">
        <CartProvider>
          <Navbar />
          <main className="flex-1">
            {children}
          </main>
          <footer className="bg-white border-t border-gray-200 mt-auto">
            <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-500 text-sm">
              © 2026 Kitob Dunyosi. Barcha huquqlar himoyalangan.
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  )
}
