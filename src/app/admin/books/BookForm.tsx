'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Category { id: number; name: string }
interface Book {
  id: number; title: string; author: string; price: number
  description?: string | null; stock: number; categoryId?: number | null; coverImage?: string | null
}

export function BookForm({ categories, book }: { categories: Category[]; book?: Book }) {
  const router = useRouter()
  const isEdit = !!book

  const [form, setForm] = useState({
    title: book?.title || '',
    author: book?.author || '',
    price: book?.price?.toString() || '',
    description: book?.description || '',
    stock: book?.stock?.toString() || '0',
    categoryId: book?.categoryId?.toString() || '',
    coverImage: book?.coverImage || '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [field]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const url = isEdit ? `/api/books/${book!.id}` : '/api/books'
      const method = isEdit ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, price: parseFloat(form.price), stock: parseInt(form.stock), categoryId: form.categoryId || null }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      router.push('/admin/books')
      router.refresh()
    } catch {
      setError('Xatolik yuz berdi')
    } finally {
      setLoading(false)
    }
  }

  const inputCls = 'w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-white'
  const labelCls = 'block text-sm font-medium text-gray-700 mb-1.5'

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 p-8 space-y-6">
      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="sm:col-span-2">
          <label className={labelCls}>Kitob nomi *</label>
          <input type="text" value={form.title} onChange={set('title')} required placeholder="Kitob nomini kiriting" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Muallif *</label>
          <input type="text" value={form.author} onChange={set('author')} required placeholder="Muallif ismi" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Kategoriya</label>
          <select value={form.categoryId} onChange={set('categoryId')} className={inputCls}>
            <option value="">Tanlanmagan</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Narxi (so'm) *</label>
          <input type="number" value={form.price} onChange={set('price')} required min="0" placeholder="45000" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Ombordagi miqdori</label>
          <input type="number" value={form.stock} onChange={set('stock')} min="0" placeholder="0" className={inputCls} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Muqova rasmi (URL)</label>
          <input type="url" value={form.coverImage} onChange={set('coverImage')} placeholder="https://..." className={inputCls} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Tavsif</label>
          <textarea value={form.description} onChange={set('description')} rows={4} placeholder="Kitob haqida qisqacha..." className={inputCls + ' resize-none'} />
        </div>
      </div>

      <div className="flex gap-4 pt-2">
        <button type="submit" disabled={loading} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors">
          {loading ? 'Saqlanmoqda...' : isEdit ? 'Saqlash' : "Qo'shish"}
        </button>
        <button type="button" onClick={() => router.back()} className="px-8 py-3 rounded-xl font-semibold text-gray-600 hover:bg-gray-100 transition-colors">
          Bekor qilish
        </button>
      </div>
    </form>
  )
}
