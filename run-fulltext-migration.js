import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const prisma = new PrismaClient()

async function runMigration() {
  try {
    console.log('Running full-text search migration...')

    const migrationSQL = fs.readFileSync(
      path.join(__dirname, 'prisma', 'migrations', '20251202130200_add_fulltext_search_indexes', 'migration.sql'),
      'utf-8'
    )

    // Split by semicolon and execute each statement
    const statements = migrationSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'))

    for (const statement of statements) {
      console.log('Executing:', statement.substring(0, 80) + '...')
      await prisma.$executeRawUnsafe(statement)
    }

    console.log('✅ Migration completed successfully!')

    // Mark migration as applied in _prisma_migrations table
    await prisma.$executeRawUnsafe(`
      INSERT INTO _prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count)
      VALUES (
        gen_random_uuid(),
        '${Buffer.from('add_fulltext_search_indexes').toString('base64')}',
        NOW(),
        '20251202130200_add_fulltext_search_indexes',
        NULL,
        NULL,
        NOW(),
        1
      )
      ON CONFLICT DO NOTHING
    `)

    console.log('✅ Migration recorded in _prisma_migrations table')

  } catch (error) {
    console.error('❌ Migration failed:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

runMigration()
