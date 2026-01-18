import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const prisma = new PrismaClient()

async function runMigration() {
  try {
    const sqlPath = path.join(__dirname, 'prisma/migrations/20251130000001_add_clinical_references_to_calculator/migration.sql')
    const sql = fs.readFileSync(sqlPath, 'utf-8')

    // Split SQL by semicolon and execute each statement
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0)

    for (const statement of statements) {
      console.log('Executing:', statement.substring(0, 100) + '...')
      await prisma.$executeRawUnsafe(statement)
    }

    console.log('Migration executed successfully!')
    await prisma.$disconnect()
    process.exit(0)
  } catch (err) {
    console.error('Migration failed:', err)
    await prisma.$disconnect()
    process.exit(1)
  }
}

runMigration()
