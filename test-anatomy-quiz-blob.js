import axios from 'axios'
import FormData from 'form-data'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const BASE_URL = 'http://localhost:5000'

async function getAdminToken() {
  console.log('🔐 Logging in as admin...')
  try {
    const response = await axios.post(`${BASE_URL}/api/v1/login`, {
      email: 'admin@mediko.id',
      password: 'admin123'
    })
    console.log('✅ Login successful\n')
    return response.data.data.accessToken
  } catch (error) {
    console.error('❌ Login failed:', error.message)
    if (error.response) {
      console.error('Status:', error.response.status)
      console.error('Data:', error.response.data)
    }
    throw error
  }
}

async function testCreateQuizFlow() {
  console.log('🧪 Testing Anatomy Quiz Create Flow with Blob Structure\n')

  try {
    // Step 0: Get admin token
    const TOKEN = await getAdminToken()
    // Step 1: Upload an image
    console.log('Step 1: Uploading test image...')

    // Create a test image file
    const testImagePath = path.join(__dirname, 'test-image.jpg')
    if (!fs.existsSync(testImagePath)) {
      // Create a simple test file if it doesn't exist
      const testData = Buffer.from('test image data')
      fs.writeFileSync(testImagePath, testData)
    }

    const formData = new FormData()
    formData.append('file', fs.createReadStream(testImagePath))
    formData.append('type', 'anatomy')

    const uploadResponse = await axios.post(`${BASE_URL}/api/v1/upload/image`, formData, {
      headers: {
        ...formData.getHeaders(),
        'Authorization': `Bearer ${TOKEN}`
      }
    })

    console.log('✅ Image uploaded successfully')
    console.log('Response data:', JSON.stringify(uploadResponse.data.data, null, 2))

    const { blobId, url, fileName, byteSize } = uploadResponse.data.data

    // Verify response structure
    if (!blobId || !url || !fileName || !byteSize) {
      console.error('❌ Upload response missing required fields!')
      console.log('Expected: blobId, url, fileName, byteSize')
      console.log('Got:', Object.keys(uploadResponse.data.data))
      return
    }

    console.log('\n' + '='.repeat(60) + '\n')

    // Step 2: Create a quiz with the uploaded image
    console.log('Step 2: Creating quiz with uploaded image...')

    const quizData = {
      title: 'Test Quiz - Blob Structure',
      description: 'Testing the new blob structure',
      blobId: blobId,
      tags: [], // Empty for test
      questions: [
        {
          question: 'Test question 1?',
          answer: 'Test answer 1',
          order: 0
        },
        {
          question: 'Test question 2?',
          answer: 'Test answer 2',
          order: 1
        }
      ],
      status: 'published'
    }

    const createResponse = await axios.post(`${BASE_URL}/api/v1/admin/anatomy`, quizData, {
      headers: {
        'Authorization': `Bearer ${TOKEN}`,
        'Content-Type': 'application/json'
      }
    })

    console.log('✅ Quiz created successfully')
    console.log('Response:', JSON.stringify(createResponse.data, null, 2))

    const quizId = createResponse.data.data?.id || createResponse.data.quiz?.id

    if (!quizId) {
      console.error('❌ No quiz ID returned from create')
      return
    }

    console.log('\n' + '='.repeat(60) + '\n')

    // Step 3: Fetch quiz detail to verify blob structure
    console.log('Step 3: Fetching quiz detail to verify blob structure...')

    const detailResponse = await axios.get(`${BASE_URL}/api/v1/admin/anatomy/${quizId}`, {
      headers: {
        'Authorization': `Bearer ${TOKEN}`
      }
    })

    console.log('✅ Quiz detail fetched successfully')
    const quiz = detailResponse.data.data || detailResponse.data.quiz

    console.log('\nQuiz blob structure:')
    console.log(JSON.stringify(quiz.blob, null, 2))

    // Verify blob structure
    if (!quiz.blob) {
      console.error('❌ Quiz detail does not have blob object!')
      return
    }

    if (!quiz.blob.id || !quiz.blob.url || !quiz.blob.filename || quiz.blob.size === undefined) {
      console.error('❌ Blob object missing required fields!')
      console.log('Expected: id, url, filename, size')
      console.log('Got:', Object.keys(quiz.blob))
      return
    }

    console.log('✅ Blob structure is correct!')
    console.log(`  - ID: ${quiz.blob.id}`)
    console.log(`  - Filename: ${quiz.blob.filename}`)
    console.log(`  - Size: ${quiz.blob.size} bytes`)
    console.log(`  - URL: ${quiz.blob.url.substring(0, 50)}...`)

    console.log('\n' + '='.repeat(60) + '\n')

    // Step 4: Update the quiz
    console.log('Step 4: Testing quiz update...')

    const updateData = {
      title: 'Test Quiz - Updated Blob Structure',
      description: 'Testing update with blob structure',
      blobId: quiz.blob.id, // Keep same image
      tags: [],
      questions: quiz.questions.map((q, i) => ({
        id: q.id,
        question: q.question + ' (updated)',
        answer: q.answer + ' (updated)',
        order: i
      })),
      status: 'published'
    }

    const updateResponse = await axios.put(`${BASE_URL}/api/v1/admin/anatomy/${quizId}`, updateData, {
      headers: {
        'Authorization': `Bearer ${TOKEN}`,
        'Content-Type': 'application/json'
      }
    })

    console.log('✅ Quiz updated successfully')
    console.log('Response:', JSON.stringify(updateResponse.data, null, 2))

    console.log('\n' + '='.repeat(60) + '\n')

    // Step 5: Fetch updated quiz to verify
    console.log('Step 5: Verifying updated quiz...')

    const verifyResponse = await axios.get(`${BASE_URL}/api/v1/admin/anatomy/${quizId}`, {
      headers: {
        'Authorization': `Bearer ${TOKEN}`
      }
    })

    const updatedQuiz = verifyResponse.data.data || verifyResponse.data.quiz

    console.log('✅ Updated quiz fetched')
    console.log('Title:', updatedQuiz.title)
    console.log('Blob still intact:', !!updatedQuiz.blob)
    console.log('Questions updated:', updatedQuiz.questions[0].question)

    console.log('\n' + '='.repeat(60))
    console.log('🎉 All tests passed successfully!')
    console.log('='.repeat(60))

  } catch (error) {
    console.error('\n❌ Test failed!')
    console.error('Error:', error.message)
    if (error.response) {
      console.error('Status:', error.response.status)
      console.error('Data:', JSON.stringify(error.response.data, null, 2))
    }
  }
}

// Run the test
testCreateQuizFlow()
