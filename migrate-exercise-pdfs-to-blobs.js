import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function migrateExercisePDFsToBlobs() {
  console.log('🔄 Migrating exercise PDFs to blob/attachment system...\n')

  try {
    // Find all exercise topics with PDF content
    const topics = await prisma.$queryRaw`
      SELECT id, title, pdf_url, pdf_key, pdf_filename
      FROM exercise_topics
      WHERE content_type = 'pdf'
        AND pdf_url IS NOT NULL
        AND pdf_key IS NOT NULL
    `

    console.log(`Found ${topics.length} exercise topics with PDFs\n`)

    for (const topic of topics) {
      console.log(`Processing topic #${topic.id}: "${topic.title}"`)

      // Check if blob already exists with this key
      let blob = await prisma.blobs.findFirst({
        where: { key: topic.pdf_key }
      })

      if (!blob) {
        // Create blob record
        console.log(`  Creating blob for key: ${topic.pdf_key}`)
        blob = await prisma.blobs.create({
          data: {
            key: topic.pdf_key,
            filename: topic.pdf_filename || 'exercise.pdf',
            contentType: 'application/pdf',
            byteSize: 0, // Unknown, will be updated when re-uploaded
            checksum: '', // Unknown
            metadata: JSON.stringify({
              migrated_from: 'exercise_topics',
              original_pdf_url: topic.pdf_url,
              topic_id: topic.id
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
          recordType: 'exercise_topic',
          recordId: topic.id,
          name: 'pdf'
        }
      })

      if (!existingAttachment) {
        // Create attachment record
        await prisma.attachments.create({
          data: {
            name: 'pdf',
            recordType: 'exercise_topic',
            recordId: topic.id,
            blobId: blob.id
          }
        })
        console.log(`  ✅ Attachment created\n`)
      } else {
        console.log(`  ℹ️  Attachment already exists\n`)
      }
    }

    console.log('=' .repeat(60))
    console.log(`✅ Migration complete! Processed ${topics.length} topics`)
    console.log('=' .repeat(60))
    console.log('\nNext steps:')
    console.log('1. Verify the migration by checking a few topics in the admin panel')
    console.log('2. Update the frontend to use the new blob structure')
    console.log('3. Once verified, you can remove pdf_url, pdf_key, pdf_filename columns')
    console.log('   from the exercise_topics table\n')

  } catch (error) {
    console.error('❌ Migration failed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

migrateExercisePDFsToBlobs()
