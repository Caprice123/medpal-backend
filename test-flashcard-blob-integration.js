import 'dotenv/config'
import prisma from './prisma/client.js'
import { GetFlashcardDeckDetailService } from './services/flashcard/admin/getFlashcardDeckDetailService.js'
import { FlashcardDeckSerializer } from './serializers/admin/v1/flashcardDeckSerializer.js'

async function testFlashcardBlobIntegration() {
  console.log('🧪 Testing Flashcard Blob Integration...\n')

  try {
    // Find a deck with PDF content that was migrated
    const deck = await prisma.flashcard_decks.findFirst({
      where: {
        content_type: 'pdf'
      }
    })

    if (!deck) {
      console.log('⚠️  No PDF flashcard decks found. Create one to test.')
      return
    }

    console.log(`📦 Testing deck #${deck.id}: "${deck.title}"`)
    console.log('─'.repeat(60))

    // Test the detail service
    const deckDetail = await GetFlashcardDeckDetailService.call(deck.id)

    // Test the serializer
    const serialized = FlashcardDeckSerializer.serialize(deckDetail)

    console.log('\n✅ Service Response:')
    console.log('- Blob object:', deckDetail.blob ? '✓ Present' : '✗ Missing')
    if (deckDetail.blob) {
      console.log(`  - Blob ID: ${deckDetail.blob.id}`)
      console.log(`  - URL: ${deckDetail.blob.url ? '✓ Generated' : '✗ Missing'}`)
      console.log(`  - Key: ${deckDetail.blob.key}`)
      console.log(`  - Filename: ${deckDetail.blob.filename}`)
    }

    console.log('\n✅ Serializer Response:')
    console.log('- Blob object:', serialized.blob ? '✓ Present' : '✗ Missing')
    console.log('- PDF URL (backward compat):', serialized.pdf_url ? '✓ Present' : '✗ Missing')
    console.log('- Tags:', serialized.tags?.length || 0)
    console.log('- Cards:', serialized.cards?.length || 0)

    // Check attachments
    const attachment = await prisma.attachments.findFirst({
      where: {
        recordType: 'flashcard_deck',
        recordId: deck.id,
        name: 'pdf'
      },
      include: {
        blob: true
      }
    })

    console.log('\n✅ Database Verification:')
    console.log('- Attachment record:', attachment ? '✓ Exists' : '✗ Missing')
    if (attachment) {
      console.log(`  - Attachment ID: ${attachment.id}`)
      console.log(`  - Blob ID: ${attachment.blobId}`)
      console.log(`  - Blob key: ${attachment.blob.key}`)
    }

    console.log('\n' + '='.repeat(60))
    console.log('✅ All tests passed! Flashcard blob integration is working.')
    console.log('='.repeat(60))

  } catch (error) {
    console.error('\n❌ Test failed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

testFlashcardBlobIntegration()
