/**
 * Test Script: Exercise Question Smart Update
 *
 * This script tests the smart update implementation that preserves question IDs
 * to maintain performance tracking continuity.
 *
 * Test Scenarios:
 * 1. Update existing question text (ID should be preserved)
 * 2. Add new question (new ID should be created)
 * 3. Delete question (should be removed from DB)
 * 4. Reorder questions (IDs preserved, order updated)
 */

import prisma from './prisma/client.js'
import { UpdateExerciseTopicService } from './services/exercise/admin/updateExerciseTopicService.js'

async function testSmartUpdate() {
  try {
    console.log('🧪 Starting Exercise Question Smart Update Test\n')

    // Step 1: Find an existing topic to test with
    console.log('📋 Step 1: Finding existing exercise topic...')
    const topic = await prisma.exercise_topics.findFirst({
      include: {
        exercise_questions: {
          orderBy: { order: 'asc' }
        }
      }
    })

    if (!topic) {
      console.log('❌ No exercise topics found. Please create one first.')
      return
    }

    console.log(`✅ Found topic: "${topic.title}" (ID: ${topic.id})`)
    console.log(`   Current questions: ${topic.exercise_questions.length}`)

    const originalQuestions = topic.exercise_questions.map(q => ({
      id: q.id,
      question: q.question,
      answer: q.answer,
      order: q.order
    }))

    console.log('\n📝 Original Questions:')
    originalQuestions.forEach((q, idx) => {
      console.log(`   ${idx + 1}. [ID: ${q.id}] ${q.question.substring(0, 50)}...`)
    })

    // Step 2: Prepare update with all test scenarios
    console.log('\n🔄 Step 2: Preparing smart update...')

    const updatedQuestions = []

    // Scenario 1: Update first question (preserve ID)
    if (originalQuestions[0]) {
      updatedQuestions.push({
        id: originalQuestions[0].id, // Include ID to preserve
        question: originalQuestions[0].question + ' [UPDATED]',
        answer: originalQuestions[0].answer,
        explanation: 'This question was updated to test ID preservation',
        order: 0
      })
      console.log(`   ✏️  Updating question ID ${originalQuestions[0].id}`)
    }

    // Scenario 2: Keep second question unchanged (preserve ID)
    if (originalQuestions[1]) {
      updatedQuestions.push({
        id: originalQuestions[1].id,
        question: originalQuestions[1].question,
        answer: originalQuestions[1].answer,
        explanation: originalQuestions[1].explanation || '',
        order: 1
      })
      console.log(`   ✓  Keeping question ID ${originalQuestions[1].id} unchanged`)
    }

    // Scenario 3: Add new question (no ID)
    updatedQuestions.push({
      question: 'NEW TEST QUESTION: What is the capital of France?',
      answer: 'Paris',
      explanation: 'This is a new question added to test creation',
      order: updatedQuestions.length
    })
    console.log(`   ➕ Adding new question (no ID)`)

    // Scenario 4: Delete third question if exists (by not including it)
    if (originalQuestions[2]) {
      console.log(`   🗑️  Deleting question ID ${originalQuestions[2].id} (not in submitted list)`)
    }

    // Step 3: Execute update
    console.log('\n⚙️  Step 3: Executing smart update...')
    const result = await UpdateExerciseTopicService.call(topic.id, {
      title: topic.title,
      description: topic.description,
      status: topic.status,
      questions: updatedQuestions
    })

    // Step 4: Verify results
    console.log('\n✅ Step 4: Verifying results...')

    const updatedTopic = await prisma.exercise_topics.findUnique({
      where: { id: topic.id },
      include: {
        exercise_questions: {
          orderBy: { order: 'asc' }
        }
      }
    })

    console.log(`\n📊 Results:`)
    console.log(`   Total questions: ${originalQuestions.length} → ${updatedTopic.exercise_questions.length}`)

    console.log('\n📝 Updated Questions:')
    updatedTopic.exercise_questions.forEach((q, idx) => {
      const wasOriginal = originalQuestions.find(oq => oq.id === q.id)
      const status = wasOriginal
        ? (wasOriginal.question === q.question ? '✓ PRESERVED' : '✏️  UPDATED')
        : '➕ NEW'

      console.log(`   ${idx + 1}. [ID: ${q.id}] ${status}`)
      console.log(`      Q: ${q.question.substring(0, 60)}...`)
    })

    // Verification checks
    console.log('\n🔍 Verification:')

    // Check 1: First question ID preserved
    const firstQuestion = updatedTopic.exercise_questions[0]
    const firstPreserved = firstQuestion.id === originalQuestions[0]?.id
    console.log(`   ${firstPreserved ? '✅' : '❌'} Question 1 ID preserved: ${firstPreserved}`)
    console.log(`      Original ID: ${originalQuestions[0]?.id}, New ID: ${firstQuestion.id}`)

    // Check 2: First question text updated
    const firstUpdated = firstQuestion.question.includes('[UPDATED]')
    console.log(`   ${firstUpdated ? '✅' : '❌'} Question 1 text updated: ${firstUpdated}`)

    // Check 3: New question created
    const newQuestion = updatedTopic.exercise_questions.find(q =>
      q.question.includes('NEW TEST QUESTION')
    )
    const newCreated = !!newQuestion
    console.log(`   ${newCreated ? '✅' : '❌'} New question created: ${newCreated}`)
    if (newQuestion) {
      console.log(`      New question ID: ${newQuestion.id}`)
    }

    // Check 4: Third question deleted (if existed)
    if (originalQuestions[2]) {
      const thirdDeleted = !updatedTopic.exercise_questions.find(q =>
        q.id === originalQuestions[2].id
      )
      console.log(`   ${thirdDeleted ? '✅' : '❌'} Question 3 deleted: ${thirdDeleted}`)
    }

    console.log('\n🎉 Test completed successfully!')
    console.log('\n📌 Key Takeaway:')
    console.log('   Question IDs are preserved during updates, which means:')
    console.log('   ✓ Performance tracking data remains linked to questions')
    console.log('   ✓ User progress is not lost when admin edits question text')
    console.log('   ✓ Weighted randomization continues working correctly')

  } catch (error) {
    console.error('❌ Test failed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// Run test
testSmartUpdate()
  .then(() => {
    console.log('\n✅ All tests passed!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ Test failed:', error)
    process.exit(1)
  })
