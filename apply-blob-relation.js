import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import fs from 'fs'

const prisma = new PrismaClient()

async function applyBlobRelation() {
  console.log('🔄 Applying blob/attachment relation migration...\n')

  try {
    // Read the migration SQL
    const sql = fs.readFileSync('./prisma/migrations/20251228_add_blob_attachment_relation/migration.sql', 'utf8')

    // Remove comments and split into individual commands
    const cleanSql = sql
      .split('\n')
      .filter(line => !line.trim().startsWith('--'))
      .join('\n')

    const commands = cleanSql
      .split(';')
      .map(cmd => cmd.trim())
      .filter(cmd => cmd.length > 0)

    console.log('Executing SQL commands:')
    for (const command of commands) {
      const preview = command.substring(0, 80).replace(/\s+/g, ' ')
      console.log(`  ${preview}...`)
      try {
        await prisma.$executeRawUnsafe(command)
        console.log('  ✅ Success')
      } catch (error) {
        if (error.message.includes('already exists')) {
          console.log('  ℹ️  Already exists, skipping')
        } else {
          throw error
        }
      }
    }

    console.log('\n✅ Blob/attachment relation migration applied!')

    // Verify
    console.log('\n🔍 Verifying...')

    const fkCheck = await prisma.$queryRaw`
      SELECT constraint_name
      FROM information_schema.table_constraints
      WHERE table_name = 'attachments'
        AND constraint_type = 'FOREIGN KEY'
        AND constraint_name = 'attachments_blobId_fkey'
    `

    const indexCheck = await prisma.$queryRaw`
      SELECT indexname
      FROM pg_indexes
      WHERE tablename = 'blobs'
        AND indexname = 'blobs_checksum_idx'
    `

    console.log(`✅ Foreign key: ${fkCheck.length > 0 ? 'EXISTS' : 'MISSING'}`)
    console.log(`✅ Checksum index: ${indexCheck.length > 0 ? 'EXISTS' : 'MISSING'}`)

  } catch (error) {
    console.error('\n❌ Migration failed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

applyBlobRelation()
