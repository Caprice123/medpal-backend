import prisma from './prisma/client.js'

async function testCalculatorTags() {
  try {
    // Get a calculator topic with tags
    const topic = await prisma.calculator_topics.findFirst({
      include: {
        calculator_fields: {
          orderBy: { order: 'asc' },
          include: {
            field_options: {
              orderBy: { order: 'asc' }
            }
          }
        },
        calculator_topic_tags: {
          include: {
            tags: true
          }
        }
      }
    })

    if (!topic) {
      console.log('No calculator topics found')
      return
    }

    console.log('Topic ID:', topic.id)
    console.log('Topic Title:', topic.title)
    console.log('\nCalculator Topic Tags:')
    console.log(JSON.stringify(topic.calculator_topic_tags, null, 2))

    // Test serialization
    const topicTags = (topic.calculator_topic_tags || [])
      .filter(tt => tt.tags)
      .map(tt => ({
        id: tt.tags.id,
        name: tt.tags.name,
        tagGroupId: tt.tags.tag_group_id
      }))

    console.log('\nSerialized Tags:')
    console.log(JSON.stringify(topicTags, null, 2))

  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testCalculatorTags()
