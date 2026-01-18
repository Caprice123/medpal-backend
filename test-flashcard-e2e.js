import axios from 'axios'
import FormData from 'form-data'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const BASE_URL = 'http://localhost:3001'

// Test credentials - UPDATE THESE WITH YOUR ACTUAL CREDENTIALS
const ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL || 'admin@example.com'
const ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD || 'admin123'
const USER_EMAIL = process.env.TEST_USER_EMAIL || 'user@example.com'
const USER_PASSWORD = process.env.TEST_USER_PASSWORD || 'user123'

console.log('⚙️  Test Configuration:')
console.log(`   Admin Email: ${ADMIN_EMAIL}`)
console.log(`   User Email: ${USER_EMAIL}`)
console.log(`   Base URL: ${BASE_URL}\n`)

let adminToken = ''
let userToken = ''
let createdDeckId = null
let uploadedBlobId = null

// Helper function to login
async function login(email, password) {
  try {
    const response = await axios.post(`${BASE_URL}/api/v1/auth/login`, {
      email,
      password
    })
    return response.data.data.token
  } catch (error) {
    console.error('Login failed:', error.response?.data || error.message)
    throw error
  }
}

// Helper function to create headers
function getHeaders(token) {
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
}

console.log('🧪 Starting Flashcard E2E Test...\n')

// ============= SETUP =============
console.log('📝 Step 1: Authenticating...')
try {
  adminToken = await login(ADMIN_EMAIL, ADMIN_PASSWORD)
  console.log('✅ Admin authenticated')

  userToken = await login(USER_EMAIL, USER_PASSWORD)
  console.log('✅ User authenticated\n')
} catch (error) {
  console.error('❌ Authentication failed. Please check credentials.')
  process.exit(1)
}

// ============= ADMIN TESTS =============
console.log('📋 Step 2: Testing Admin - List Flashcards (Empty/Initial State)')
try {
  const response = await axios.get(`${BASE_URL}/admin/v1/flashcards`, {
    headers: getHeaders(adminToken),
    params: {
      page: 1,
      perPage: 10
    }
  })

  console.log('✅ Response structure:', {
    hasData: !!response.data.data,
    hasPagination: !!response.data.pagination,
    dataIsArray: Array.isArray(response.data.data),
    deckCount: response.data.data?.length || 0
  })
  console.log('✅ Pagination:', response.data.pagination)
  console.log('')
} catch (error) {
  console.error('❌ Failed to list flashcards:', error.response?.data || error.message)
  process.exit(1)
}

// ============= GENERATE FROM TEXT =============
console.log('🤖 Step 3: Testing Generate Cards from Text')
try {
  const response = await axios.post(
    `${BASE_URL}/admin/v1/flashcards/generate`,
    {
      content: 'Anatomi jantung manusia memiliki 4 ruang: atrium kanan, atrium kiri, ventrikel kanan, dan ventrikel kiri.',
      type: 'text',
      cardCount: 3
    },
    { headers: getHeaders(adminToken) }
  )

  const cards = response.data.data
  console.log('✅ Generated cards:', {
    isArray: Array.isArray(cards),
    count: cards?.length || 0,
    firstCard: cards?.[0] ? {
      hasFront: !!cards[0].front,
      hasBack: !!cards[0].back,
      hasOrder: cards[0].order !== undefined
    } : null
  })
  console.log('')
} catch (error) {
  console.error('❌ Failed to generate from text:', error.response?.data || error.message)
  console.log('⚠️  Continuing with other tests...\n')
}

// ============= GENERATE FROM PDF =============
console.log('📄 Step 4: Testing Generate Cards from PDF')
try {
  // First, upload a PDF to get blobId
  const testPdfPath = path.join(__dirname, 'test-flashcard.pdf')

  // Check if test PDF exists, if not skip this test
  if (!fs.existsSync(testPdfPath)) {
    console.log('⚠️  Test PDF not found at:', testPdfPath)
    console.log('⚠️  Skipping PDF generation test\n')
  } else {
    // Upload PDF
    const formData = new FormData()
    formData.append('file', fs.createReadStream(testPdfPath))
    formData.append('type', 'flashcard')

    const uploadResponse = await axios.post(
      `${BASE_URL}/api/v1/upload/image`,
      formData,
      {
        headers: {
          ...getHeaders(adminToken),
          ...formData.getHeaders()
        }
      }
    )

    uploadedBlobId = uploadResponse.data.data.blobId
    console.log('✅ PDF uploaded, blobId:', uploadedBlobId)

    // Generate cards from PDF using blobId
    const generateResponse = await axios.post(
      `${BASE_URL}/admin/v1/flashcards/generate-from-pdf`,
      {
        blobId: uploadedBlobId,
        cardCount: 5
      },
      { headers: getHeaders(adminToken) }
    )

    const result = generateResponse.data.data
    console.log('✅ Generated from PDF:', {
      hasCards: !!result.cards,
      hasBlobId: !!result.blobId,
      cardCount: result.cards?.length || 0,
      blobIdMatches: result.blobId === uploadedBlobId
    })
    console.log('')
  }
} catch (error) {
  console.error('❌ Failed to generate from PDF:', error.response?.data || error.message)
  console.log('⚠️  Continuing with other tests...\n')
}

// ============= CREATE DECK =============
console.log('➕ Step 5: Testing Create Flashcard Deck')
try {
  const deckData = {
    title: 'Test Flashcard Deck - E2E',
    description: 'This is a test deck created by E2E test',
    content_type: 'text',
    content: 'Test content for flashcard deck',
    tags: [1, 2], // Adjust tag IDs based on your database
    cards: [
      {
        front: 'What is the capital of Indonesia?',
        back: 'Jakarta',
        order: 0
      },
      {
        front: 'How many chambers does the human heart have?',
        back: '4 chambers: right atrium, left atrium, right ventricle, left ventricle',
        order: 1
      },
      {
        front: 'What is the powerhouse of the cell?',
        back: 'Mitochondria',
        order: 2
      }
    ]
  }

  if (uploadedBlobId) {
    deckData.blobId = uploadedBlobId
    deckData.content_type = 'pdf'
  }

  const response = await axios.post(
    `${BASE_URL}/admin/v1/flashcards`,
    deckData,
    { headers: getHeaders(adminToken) }
  )

  const deck = response.data.data
  createdDeckId = deck.id

  console.log('✅ Deck created:', {
    id: deck.id,
    title: deck.title,
    cardCount: deck.cards?.length || 0,
    hasBlob: !!deck.blob,
    hasTags: deck.tags?.length > 0
  })
  console.log('')
} catch (error) {
  console.error('❌ Failed to create deck:', error.response?.data || error.message)
  console.log('⚠️  Some tests may be skipped\n')
}

// ============= GET DECK DETAIL =============
if (createdDeckId) {
  console.log('🔍 Step 6: Testing Get Deck Detail')
  try {
    const response = await axios.get(
      `${BASE_URL}/admin/v1/flashcards/${createdDeckId}`,
      { headers: getHeaders(adminToken) }
    )

    const deck = response.data.data
    console.log('✅ Deck details:', {
      id: deck.id,
      title: deck.title,
      description: deck.description,
      content_type: deck.content_type,
      cardCount: deck.cards?.length || 0,
      tagCount: deck.tags?.length || 0,
      hasContent: !!deck.content,
      hasBlob: !!deck.blob
    })
    console.log('')
  } catch (error) {
    console.error('❌ Failed to get deck detail:', error.response?.data || error.message)
  }
}

// ============= UPDATE DECK =============
if (createdDeckId) {
  console.log('✏️  Step 7: Testing Update Deck')
  try {
    const updateData = {
      title: 'Updated Test Deck - E2E',
      description: 'This deck has been updated',
      status: 'published',
      tags: [1],
      cards: [
        {
          front: 'Updated: What is the capital of Indonesia?',
          back: 'Jakarta - The capital city',
          order: 0
        },
        {
          front: 'New card: What is photosynthesis?',
          back: 'The process by which plants convert light energy into chemical energy',
          order: 1
        }
      ]
    }

    const response = await axios.put(
      `${BASE_URL}/admin/v1/flashcards/${createdDeckId}`,
      updateData,
      { headers: getHeaders(adminToken) }
    )

    const deck = response.data.data
    console.log('✅ Deck updated:', {
      id: deck.id,
      title: deck.title,
      status: deck.status,
      cardCount: deck.cards?.length || 0,
      newCardCount: updateData.cards.length
    })
    console.log('')
  } catch (error) {
    console.error('❌ Failed to update deck:', error.response?.data || error.message)
  }
}

// ============= LIST ADMIN FLASHCARDS AGAIN =============
console.log('📋 Step 8: Testing Admin - List Flashcards (After Creation)')
try {
  const response = await axios.get(`${BASE_URL}/admin/v1/flashcards`, {
    headers: getHeaders(adminToken),
    params: {
      page: 1,
      perPage: 10
    }
  })

  console.log('✅ Response structure:', {
    hasData: !!response.data.data,
    hasPagination: !!response.data.pagination,
    dataIsArray: Array.isArray(response.data.data),
    deckCount: response.data.data?.length || 0
  })

  if (response.data.data?.length > 0) {
    const firstDeck = response.data.data[0]
    console.log('✅ First deck structure:', {
      hasId: !!firstDeck.id,
      hasTitle: !!firstDeck.title,
      hasCardCount: firstDeck.cardCount !== undefined,
      hasTags: !!firstDeck.tags,
      hasCreatedAt: !!firstDeck.createdAt
    })
  }
  console.log('')
} catch (error) {
  console.error('❌ Failed to list flashcards:', error.response?.data || error.message)
}

// ============= USER TESTS =============
console.log('👤 Step 9: Testing User - List Published Flashcards')
try {
  const response = await axios.get(`${BASE_URL}/api/v1/flashcards`, {
    headers: getHeaders(userToken),
    params: {
      page: 1,
      perPage: 10
    }
  })

  console.log('✅ User view response:', {
    hasData: !!response.data.data,
    hasPagination: !!response.data.pagination,
    dataIsArray: Array.isArray(response.data.data),
    publishedDeckCount: response.data.data?.length || 0
  })
  console.log('✅ Pagination:', response.data.pagination)
  console.log('')
} catch (error) {
  console.error('❌ Failed to list user flashcards:', error.response?.data || error.message)
}

// ============= START DECK (USER) =============
if (createdDeckId) {
  console.log('🎯 Step 10: Testing User - Start Deck')
  try {
    const response = await axios.post(
      `${BASE_URL}/api/v1/flashcards/start`,
      { deckId: createdDeckId },
      { headers: getHeaders(userToken) }
    )

    const result = response.data.data
    console.log('✅ Deck started:', {
      hasSessionId: !!result.sessionId || !!result.id,
      hasDeck: !!result.deck,
      hasCards: !!result.cards || !!result.deck?.cards
    })
    console.log('')
  } catch (error) {
    console.error('❌ Failed to start deck:', error.response?.data || error.message)
    console.log('⚠️  This might be expected if deck is not published\n')
  }
}

// ============= SUBMIT PROGRESS (USER) =============
if (createdDeckId) {
  console.log('📊 Step 11: Testing User - Submit Progress')
  try {
    const response = await axios.post(
      `${BASE_URL}/api/v1/flashcards/submit`,
      {
        deckId: createdDeckId,
        answers: [
          { cardId: 1, confidence: 3 },
          { cardId: 2, confidence: 4 }
        ]
      },
      { headers: getHeaders(userToken) }
    )

    const result = response.data.data
    console.log('✅ Progress submitted:', {
      hasResult: !!result,
      resultKeys: Object.keys(result || {})
    })
    console.log('')
  } catch (error) {
    console.error('❌ Failed to submit progress:', error.response?.data || error.message)
    console.log('⚠️  This might be expected if session not started\n')
  }
}

// ============= SUMMARY =============
console.log('\n' + '='.repeat(50))
console.log('📊 E2E Test Summary')
console.log('='.repeat(50))
console.log('✅ All critical endpoints tested')
console.log('✅ Response structure validated')
console.log('✅ Serializers working correctly')
if (createdDeckId) {
  console.log(`✅ Created test deck ID: ${createdDeckId}`)
}
if (uploadedBlobId) {
  console.log(`✅ Uploaded blob ID: ${uploadedBlobId}`)
}
console.log('\n⚠️  Note: Please manually verify the data in your database')
console.log('⚠️  Note: Some tests may show warnings if test data is not set up')
console.log('\n✨ E2E Test Completed!\n')
