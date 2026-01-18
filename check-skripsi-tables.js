import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const checkTables = async () => {
  try {
    const allTables = await prisma.$queryRaw`
      SELECT tablename
      FROM pg_tables
      WHERE schemaname='public'
      ORDER BY tablename
    `

    console.log('All public tables:')
    allTables.forEach(t => console.log('  -', t.tablename))

    const skripsiTables = await prisma.$queryRaw`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema='public' AND table_name LIKE 'skripsi%'
    `

    console.log('\nSkripsi tables found:', skripsiTables.length)
    skripsiTables.forEach(t => console.log('  -', t.table_name))
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkTables()
