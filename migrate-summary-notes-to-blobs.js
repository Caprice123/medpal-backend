import prisma from './prisma/client.js'

/**
 * Migration script to convert existing summary notes source files to blob attachments
 * This migrates data from the old system (source_key, source_url, source_type, source_filename)
 * to the new centralized blob system using attachments table
 */

async function migrateSummaryNotesToBlobs() {
  console.log('Starting migration of summary notes to blob system...')

  try {
    // Find all summary notes that have source_key (indicating they have a source file)
    const summaryNotes = await prisma.summary_notes.findMany({
      where: {
        source_key: {
          not: null
        }
      }
    })

    console.log(`Found ${summaryNotes.length} summary notes with source files to migrate`)

    let migratedCount = 0
    let skippedCount = 0
    let errorCount = 0

    for (const note of summaryNotes) {
      try {
        console.log(`\nMigrating summary note ID ${note.id}: ${note.title}`)

        // Check if blob already exists with this key
        let blob = await prisma.blobs.findFirst({
          where: {
            key: note.source_key
          }
        })

        if (!blob) {
          // Create new blob record
          blob = await prisma.blobs.create({
            data: {
              key: note.source_key,
              filename: note.source_filename || 'document.pdf',
              contentType: note.source_type || 'application/pdf',
              byteSize: 0, // We don't have this information, set to 0
              checksum: '', // We don't have this information
              metadata: JSON.stringify({
                migrated_from: 'summary_notes',
                note_id: note.id,
                original_url: note.source_url
              })
            }
          })
          console.log(`  ✓ Created blob ID ${blob.id} for key: ${note.source_key}`)
        } else {
          console.log(`  ℹ Blob already exists (ID ${blob.id})`)
        }

        // Check if attachment already exists
        const existingAttachment = await prisma.attachments.findFirst({
          where: {
            recordType: 'summary_note',
            recordId: note.id,
            name: 'source_document'
          }
        })

        if (!existingAttachment) {
          // Create attachment record
          await prisma.attachments.create({
            data: {
              name: 'source_document',
              recordType: 'summary_note',
              recordId: note.id,
              blobId: blob.id
            }
          })
          console.log(`  ✓ Created attachment linking note ${note.id} to blob ${blob.id}`)
          migratedCount++
        } else {
          console.log(`  ℹ Attachment already exists, skipping`)
          skippedCount++
        }

      } catch (error) {
        console.error(`  ✗ Error migrating note ID ${note.id}:`, error.message)
        errorCount++
      }
    }

    console.log('\n' + '='.repeat(60))
    console.log('Migration Summary:')
    console.log(`  Total notes found: ${summaryNotes.length}`)
    console.log(`  Successfully migrated: ${migratedCount}`)
    console.log(`  Skipped (already migrated): ${skippedCount}`)
    console.log(`  Errors: ${errorCount}`)
    console.log('='.repeat(60))

    if (errorCount === 0) {
      console.log('\n✓ Migration completed successfully!')
    } else {
      console.log('\n⚠ Migration completed with some errors. Please review the log above.')
    }

  } catch (error) {
    console.error('Fatal error during migration:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// Run the migration
migrateSummaryNotesToBlobs()
  .catch((error) => {
    console.error('Migration failed:', error)
    process.exit(1)
  })
