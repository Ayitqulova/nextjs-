import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const SECRET = process.env.JWT_SECRET || 'bookstore-super-secret-key-change-in-production'

function base64urlToBytes(str: string): Uint8Array {
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function verifyTokenEdge(token: string): Promise<{ id: number; role: string } | null> {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const [header, body, sig] = parts
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(SECRET),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    )
    const valid = await crypto.subtle.verify('HMAC', key, base64urlToBytes(sig), new TextEncoder().encode(`${header}.${body}`))
    if (!valid) return null
    const payload = JSON.parse(new TextDecoder().decode(base64urlToBytes(body)))
    if (payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get('auth_token')?.value

  if (pathname.startsWith('/admin')) {
    if (!token) return NextResponse.redirect(new URL('/login', request.url))
    const payload = await verifyTokenEdge(token)
    if (!payload || payload.role !== 'ADMIN') return NextResponse.redirect(new URL('/', request.url))
  }

  const protectedPaths = ['/cart', '/orders']
  if (protectedPaths.some(p => pathname === p || pathname.startsWith(p + '/'))) {
    if (!token) return NextResponse.redirect(new URL(`/login?from=${pathname}`, request.url))
    const payload = await verifyTokenEdge(token)
    if (!payload) {
      const res = NextResponse.redirect(new URL('/login', request.url))
      res.cookies.delete('auth_token')
      return res
    }
  }

  if (pathname === '/login' || pathname === '/register') {
    if (token) {
      const payload = await verifyTokenEdge(token)
      if (payload) return NextResponse.redirect(new URL(payload.role === 'ADMIN' ? '/admin' : '/books', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.svg|.*\\.png).*)'],
}
