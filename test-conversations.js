import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function checkConversations() {
  try {
    const count = await prisma.chatbot_conversations.count({
      where: { is_deleted: false }
    });
    console.log('Total conversations:', count);

    if (count > 0) {
      const conversations = await prisma.chatbot_conversations.findMany({
        where: { is_deleted: false },
        take: 5,
        include: {
          users: {
            select: { id: true, name: true, email: true }
          },
          _count: {
            select: {
              chatbot_messages: {
                where: { is_deleted: false }
              }
            }
          }
        },
        orderBy: { updated_at: 'desc' }
      });
      console.log('\nSample conversations:');
      conversations.forEach(c => {
        console.log('- ID:', c.id, '| Topic:', c.topic, '| User:', c.users.name, '| Messages:', c._count.chatbot_messages);
      });
    } else {
      console.log('No conversations found in database');
    }

    await prisma.$disconnect();
  } catch (error) {
    console.error('Error:', error.message);
    await prisma.$disconnect();
    process.exit(1);
  }
}

checkConversations();
