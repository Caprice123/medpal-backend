import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function migrateFlashcardPDFsToBlobs() {
  console.log('🔄 Migrating flashcard PDFs to blob/attachment system...\n')

  try {
    // Find all flashcard decks with PDF content
    const decks = await prisma.$queryRaw`
      SELECT id, title, pdf_url, pdf_key, pdf_filename
      FROM flashcard_decks
      WHERE content_type = 'pdf'
        AND pdf_url IS NOT NULL
        AND pdf_key IS NOT NULL
    `

    console.log(`Found ${decks.length} flashcard decks with PDFs\n`)

    for (const deck of decks) {
      console.log(`Processing deck #${deck.id}: "${deck.title}"`)

      // Check if blob already exists with this key
      let blob = await prisma.blobs.findFirst({
        where: { key: deck.pdf_key }
      })

      if (!blob) {
        // Create blob record
        console.log(`  Creating blob for key: ${deck.pdf_key}`)
        blob = await prisma.blobs.create({
          data: {
            key: deck.pdf_key,
            filename: deck.pdf_filename || 'flashcard.pdf',
            contentType: 'application/pdf',
            byteSize: 0, // Unknown, will be updated when re-uploaded
            checksum: '', // Unknown
            metadata: JSON.stringify({
              migrated_from: 'flashcard_decks',
              original_pdf_url: deck.pdf_url,
              deck_id: deck.id
            })
          }
        })
        console.log(`  ✅ Blob created with ID: ${blob.id}`)
      } else {
        console.log(`  ℹ️  Blob already exists with ID: ${blob.id}`)
      }

      // Check if attachment already exists
      const existingAttachment = await prisma.attachments.findFirst({
        where: {
          recordType: 'flashcard_deck',
          recordId: deck.id,
          name: 'pdf'
        }
      })

      if (!existingAttachment) {
        // Create attachment record
        await prisma.attachments.create({
          data: {
            name: 'pdf',
            recordType: 'flashcard_deck',
            recordId: deck.id,
            blobId: blob.id
          }
        })
        console.log(`  ✅ Attachment created\n`)
      } else {
        console.log(`  ℹ️  Attachment already exists\n`)
      }
    }

    console.log('=' .repeat(60))
    console.log(`✅ Migration complete! Processed ${decks.length} decks`)
    console.log('=' .repeat(60))
    console.log('\nNext steps:')
    console.log('1. Verify the migration by checking a few decks in the admin panel')
    console.log('2. Update the frontend to use the new blob structure')
    console.log('3. Once verified, you can remove pdf_url, pdf_key, pdf_filename columns')
    console.log('   from the flashcard_decks table\n')

  } catch (error) {
    console.error('❌ Migration failed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

migrateFlashcardPDFsToBlobs()
