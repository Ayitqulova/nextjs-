import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import crypto from 'crypto'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex')
  return `${salt}:${hash}`
}

async function main() {
  console.log('🌱 Seed boshlandi...')

  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.book.deleteMany()
  await prisma.category.deleteMany()
  await prisma.user.deleteMany()

  const fiction    = await prisma.category.create({ data: { name: 'Badiiy adabiyot', slug: 'fiction' } })
  const science    = await prisma.category.create({ data: { name: 'Ilmiy kitoblar',  slug: 'science' } })
  const history    = await prisma.category.create({ data: { name: 'Tarixiy kitoblar', slug: 'history' } })
  const technology = await prisma.category.create({ data: { name: 'Texnologiya',     slug: 'technology' } })
  const children   = await prisma.category.create({ data: { name: 'Bolalar uchun',   slug: 'children' } })

  const books = [
    { title: "O'tgan kunlar",      slug: 'otgan-kunlar-1',    author: 'Abdulla Qodiriy',    description: "O'zbek mumtoz adabiyotining durdonasi. Eski va yangi davr o'rtasidagi ziddiyat.",               price: 45000, stock: 50, categoryId: fiction.id,    coverImage: 'https://picsum.photos/seed/otgan/300/400' },
    { title: 'Mehrobdan chayon',   slug: 'mehrobdan-chayon-1', author: 'Abdulla Qodiriy',    description: 'Milliy ozodlik harakati va sevgi mavzusidagi tarixiy roman.',                                    price: 50000, stock: 35, categoryId: fiction.id,    coverImage: 'https://picsum.photos/seed/mehrob/300/400' },
    { title: 'Shum bola',          slug: 'shum-bola-1',        author: "G'afur G'ulom",      description: "Bolalikning shirin va achchiq lahzalarini tasvirlovchi qissa.",                                   price: 38000, stock: 60, categoryId: fiction.id,    coverImage: 'https://picsum.photos/seed/shum/300/400' },
    { title: 'Ikki eshik orasi',   slug: 'ikki-eshik-1',       author: "O'tkir Hoshimov",    description: 'Hayot sinovlari va inson ruhiyatini chuqur tahlil qiluvchi asar.',                               price: 42000, stock: 20, categoryId: fiction.id,    coverImage: 'https://picsum.photos/seed/eshik/300/400' },
    { title: "O'zbekiston tarixi", slug: 'ozbekiston-tarixi-1', author: 'Hamid Ziyodov',     description: "Qadimgi davrdan bugunga qadar O'zbekiston tarixini qamrab olgan fundamental asar.",              price: 65000, stock: 40, categoryId: history.id,   coverImage: 'https://picsum.photos/seed/tarix/300/400' },
    { title: 'Amir Temur saltanati', slug: 'amir-temur-1',     author: 'Said Azimdjonov',    description: 'Buyuk sohibqiron Amir Temur davri va uning saltanatiga oid batafsil tadqiqot.',                  price: 72000, stock: 25, categoryId: history.id,   coverImage: 'https://picsum.photos/seed/temur/300/400' },
    { title: 'Python dasturlash',  slug: 'python-dasturlash-1', author: 'Jasur Nazarov',     description: "Python dasturlash tilini noldan professional darajagacha o'rgatuvchi qo'llanma.",               price: 120000, stock: 30, categoryId: technology.id, coverImage: 'https://picsum.photos/seed/python/300/400' },
    { title: 'Veb dasturlash asoslari', slug: 'veb-dasturlash-1', author: 'Bobur Toshmatov', description: "HTML, CSS, JavaScript va React asoslarini o'z ichiga olgan keng qamrovli qo'llanma.",           price: 95000, stock: 45, categoryId: technology.id, coverImage: 'https://picsum.photos/seed/veb/300/400' },
    { title: 'Fizika sirlari',     slug: 'fizika-sirlari-1',   author: 'Alisher Yusupov',    description: "Kvant fizikasidan tortib kosmologiyagacha — murakkab tushunchalarni sodda tilda izohlash.",      price: 75000, stock: 18, categoryId: science.id,   coverImage: 'https://picsum.photos/seed/fizika/300/400' },
    { title: 'Bolalar ertaklari',  slug: 'bolalar-ertaklari-1', author: "Zulfiya Ismoilova", description: "O'zbek xalq ertaklari va yangi hikoyalar to'plami. 4 yoshdan kattalar uchun.",                   price: 35000, stock: 100, categoryId: children.id,  coverImage: 'https://picsum.photos/seed/ertak/300/400' },
  ]

  for (const book of books) {
    await prisma.book.create({ data: book })
  }

  await prisma.user.create({
    data: { email: 'admin@kitob.uz', name: 'Admin', password: hashPassword('Admin123!'), role: 'ADMIN' },
  })
  await prisma.user.create({
    data: { email: 'user@kitob.uz', name: 'Foydalanuvchi', password: hashPassword('User123!'), role: 'USER' },
  })

  console.log(`✅ ${books.length} ta kitob va 5 ta kategoriya muvaffaqiyatli qo'shildi!`)
  console.log('   Admin:         admin@kitob.uz / Admin123!')
  console.log('   Foydalanuvchi: user@kitob.uz  / User123!')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
