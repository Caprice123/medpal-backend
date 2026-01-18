import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function verifyAndApplyMigrations() {
  console.log('🔍 Verifying migration state...\n')

  try {
    // Check if foreign key already exists
    const fkCheck = await prisma.$queryRaw`
      SELECT constraint_name
      FROM information_schema.table_constraints
      WHERE table_name = 'attachments'
        AND constraint_type = 'FOREIGN KEY'
        AND constraint_name = 'attachments_blobId_fkey'
    `

    if (fkCheck.length > 0) {
      console.log('✅ Foreign key constraint already exists')
    } else {
      console.log('⚠️  Foreign key constraint does not exist - will be created by migration')
    }

    // Check if checksum index exists
    const indexCheck = await prisma.$queryRaw`
      SELECT indexname
      FROM pg_indexes
      WHERE tablename = 'blobs'
        AND indexname = 'blobs_checksum_idx'
    `

    if (indexCheck.length > 0) {
      console.log('✅ Checksum index already exists')
    } else {
      console.log('⚠️  Checksum index does not exist - will be created by migration')
    }

    // Check if PDF columns still exist
    const flashcardCols = await prisma.$queryRaw`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'flashcard_decks'
        AND column_name IN ('pdf_url', 'pdf_key', 'pdf_filename')
    `

    const exerciseCols = await prisma.$queryRaw`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'exercise_topics'
        AND column_name IN ('pdf_url', 'pdf_key', 'pdf_filename')
    `

    if (flashcardCols.length > 0 || exerciseCols.length > 0) {
      console.log('⚠️  PDF URL columns still exist - will be dropped by migration')
      console.log(`   flashcard_decks: ${flashcardCols.map(c => c.column_name).join(', ') || 'none'}`)
      console.log(`   exercise_topics: ${exerciseCols.map(c => c.column_name).join(', ') || 'none'}`)
    } else {
      console.log('✅ PDF URL columns already removed')
    }

    console.log('\n📋 Migration files created:')
    console.log('   1. prisma/migrations/20251228_add_blob_attachment_relation/migration.sql')
    console.log('   2. prisma/migrations/20251228_remove_pdf_url_columns/migration.sql')

    console.log('\n🚀 To apply these migrations, run:')
    console.log('   npx prisma migrate deploy')
    console.log('\n   Or in production/CI:')
    console.log('   npx prisma migrate deploy')

  } catch (error) {
    console.error('❌ Verification failed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

verifyAndApplyMigrations()
