import prisma from './prisma/client.js'

async function backfillQuestionCount() {
    console.log('Starting to backfill question_count for exercise_topics...')

    // Get all exercise topics
    const topics = await prisma.exercise_topics.findMany({
        select: {
            id: true,
            title: true
        }
    })

    console.log(`Found ${topics.length} exercise topics to update`)

    // Update each topic with its actual question count
    for (const topic of topics) {
        const questionCount = await prisma.exercise_questions.count({
            where: { topic_id: topic.id }
        })

        await prisma.exercise_topics.update({
            where: { id: topic.id },
            data: { question_count: questionCount }
        })

        console.log(`Updated topic "${topic.title}" (ID: ${topic.id}) with question_count: ${questionCount}`)
    }

    console.log('Backfill completed successfully!')
}

backfillQuestionCount()
    .catch(error => {
        console.error('Error during backfill:', error)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
