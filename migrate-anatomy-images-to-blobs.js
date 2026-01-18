import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function migrateAnatomyImagesToBlobs() {
  try {
    console.log('Starting anatomy quiz image migration...')

    // Get all anatomy quizzes that have image data
    const quizzes = await prisma.$queryRaw`
      SELECT id, image_url, image_key, image_filename
      FROM anatomy_quizzes
      WHERE image_url IS NOT NULL
    `

    console.log(`Found ${quizzes.length} quizzes with images to migrate`)

    for (const quiz of quizzes) {
      console.log(`\nMigrating quiz ID ${quiz.id}: ${quiz.image_filename}`)

      // Check if blob already exists for this key
      let blob = await prisma.blobs.findFirst({
        where: { key: quiz.image_key }
      })

      if (!blob) {
        // Create blob record
        blob = await prisma.blobs.create({
          data: {
            key: quiz.image_key,
            filename: quiz.image_filename || 'unknown.jpg',
            contentType: 'image/jpeg',
            byteSize: 0, // Unknown size for existing images
            checksum: '', // Unknown checksum for existing images
            metadata: JSON.stringify({
              migrated_from: 'anatomy_quizzes',
              original_url: quiz.image_url
            })
          }
        })
        console.log(`  ✓ Created blob ID ${blob.id}`)
      } else {
        console.log(`  ✓ Blob already exists ID ${blob.id}`)
      }

      // Check if attachment already exists
      const existingAttachment = await prisma.attachments.findFirst({
        where: {
          recordType: 'anatomy_quiz',
          recordId: quiz.id,
          name: 'image'
        }
      })

      if (!existingAttachment) {
        // Create attachment linking quiz to blob
        await prisma.attachments.create({
          data: {
            name: 'image',
            recordType: 'anatomy_quiz',
            recordId: quiz.id,
            blobId: blob.id
          }
        })
        console.log(`  ✓ Created attachment linking quiz to blob`)
      } else {
        console.log(`  ✓ Attachment already exists ID ${existingAttachment.id}`)
      }
    }

    console.log('\n✅ Migration completed successfully!')
    console.log(`Migrated ${quizzes.length} anatomy quiz images to blob/attachment system`)
    console.log('\nYou can now safely drop the image_url, image_key, and image_filename columns.')

  } catch (error) {
    console.error('❌ Migration failed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

migrateAnatomyImagesToBlobs()
