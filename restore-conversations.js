import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function restoreConversations() {
  try {
    // First, let's see how many deleted conversations there are
    const deletedConversations = await prisma.chatbot_conversations.findMany({
      where: { is_deleted: true },
      include: {
        users: { select: { id: true, email: true, name: true } },
        _count: { select: { chatbot_messages: true } }
      }
    })

    console.log(`\nFound ${deletedConversations.length} deleted conversations:`)
    deletedConversations.forEach(conv => {
      console.log(`  - ID: ${conv.id}, Topic: "${conv.topic}", User: ${conv.users.email}, Messages: ${conv._count.chatbot_messages}`)
    })

    if (deletedConversations.length === 0) {
      console.log('\nNo deleted conversations to restore.')
      return
    }

    // Restore all deleted conversations
    console.log('\nRestoring all deleted conversations...')
    const result = await prisma.chatbot_conversations.updateMany({
      where: { is_deleted: true },
      data: { is_deleted: false }
    })

    console.log(`\n✅ Successfully restored ${result.count} conversations!`)
    console.log('\nYou can now see these conversations in your chatbot interface.')
  } catch (error) {
    console.error('Error restoring conversations:', error)
  } finally {
    await prisma.$disconnect()
  }
}

restoreConversations()
