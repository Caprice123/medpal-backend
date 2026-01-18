import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import fs from 'fs'

const prisma = new PrismaClient()

async function runMigration() {
  console.log('🔄 Removing PDF URL columns from database...\n')

  try {
    // Read the SQL file
    const sql = fs.readFileSync('./remove-pdf-url-columns.sql', 'utf8')

    // Extract just the ALTER TABLE commands (skip BEGIN/COMMIT as we'll use Prisma transaction)
    const commands = sql
      .split('\n')
      .filter(line => line.trim().startsWith('ALTER TABLE'))

    console.log('Running SQL commands:')
    for (const command of commands) {
      console.log(`  ${command}`)
      await prisma.$executeRawUnsafe(command)
    }

    console.log('\n✅ Successfully removed PDF URL columns!')
    console.log('\nVerifying changes...')

    // Verify flashcard_decks columns
    const flashcardColumns = await prisma.$queryRaw`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'flashcard_decks'
      ORDER BY ordinal_position
    `

    console.log('\nflashcard_decks columns:', flashcardColumns.map(c => c.column_name).join(', '))

    // Verify exercise_topics columns
    const exerciseColumns = await prisma.$queryRaw`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'exercise_topics'
      ORDER BY ordinal_position
    `

    console.log('exercise_topics columns:', exerciseColumns.map(c => c.column_name).join(', '))

    const hasPdfColumns =
      flashcardColumns.some(c => ['pdf_url', 'pdf_key', 'pdf_filename'].includes(c.column_name)) ||
      exerciseColumns.some(c => ['pdf_url', 'pdf_key', 'pdf_filename'].includes(c.column_name))

    if (hasPdfColumns) {
      console.log('\n⚠️  Warning: Some PDF columns still exist!')
    } else {
      console.log('\n✅ All PDF URL columns successfully removed!')
    }

  } catch (error) {
    console.error('❌ Migration failed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

runMigration()
