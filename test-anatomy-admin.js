/**
 * Test script for Anatomy Quiz Admin CRUD operations
 * Tests: Create, Read, Update, Toggle Status, Delete
 */

import fetch from 'node-fetch';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_BASE = 'http://localhost:3000';
let authToken = null;
let createdQuizId = null;

// ANSI color codes for better output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  console.log('\n' + '='.repeat(60));
  log(title, 'cyan');
  console.log('='.repeat(60) + '\n');
}

function logSuccess(message) {
  log(`✓ ${message}`, 'green');
}

function logError(message) {
  log(`✗ ${message}`, 'red');
}

function logInfo(message) {
  log(`ℹ ${message}`, 'blue');
}

// Helper function to make authenticated requests
async function makeRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    ...options.headers,
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return data;
  } catch (error) {
    throw new Error(`Request failed: ${error.message}`);
  }
}

// Step 1: Login as admin
async function loginAsAdmin() {
  logSection('Step 1: Admin Login');

  try {
    // Using test credentials - adjust as needed
    const response = await makeRequest('/api/v1/auth/signin', {
      method: 'POST',
      body: {
        email: 'admin@medpalm.com',
        password: 'admin123'
      }
    });

    authToken = response.data.token;
    logSuccess(`Logged in successfully as ${response.data.user.email}`);
    logInfo(`User role: ${response.data.user.role}`);
    return true;
  } catch (error) {
    logError(`Login failed: ${error.message}`);
    logInfo('Trying alternative admin credentials...');

    try {
      const response = await makeRequest('/api/v1/auth/signin', {
        method: 'POST',
        body: {
          email: 'test@example.com',
          password: 'password123'
        }
      });

      authToken = response.data.token;
      logSuccess(`Logged in with alternative credentials`);
      return true;
    } catch (altError) {
      logError(`Alternative login also failed: ${altError.message}`);
      return false;
    }
  }
}

// Step 2: Create a test image file
function createTestImage() {
  logSection('Step 2: Prepare Test Image');

  // Create a simple 1x1 pixel PNG for testing
  const testImagePath = path.join(__dirname, 'test-anatomy-image.png');

  // Simple 1x1 red pixel PNG
  const pngData = Buffer.from([
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
    0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52,
    0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
    0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
    0xDE, 0x00, 0x00, 0x00, 0x0C, 0x49, 0x44, 0x41,
    0x54, 0x08, 0xD7, 0x63, 0xF8, 0xCF, 0xC0, 0x00,
    0x00, 0x03, 0x01, 0x01, 0x00, 0x18, 0xDD, 0x8D,
    0xB4, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E,
    0x44, 0xAE, 0x42, 0x60, 0x82
  ]);

  fs.writeFileSync(testImagePath, pngData);
  logSuccess(`Test image created at: ${testImagePath}`);

  return testImagePath;
}

// Step 3: Upload image
async function uploadImage(imagePath) {
  logSection('Step 3: Upload Anatomy Image');

  try {
    const formData = new FormData();
    formData.append('image', fs.createReadStream(imagePath));

    const response = await makeRequest('/admin/v1/anatomy/upload-image', {
      method: 'POST',
      body: formData,
      headers: formData.getHeaders()
    });

    logSuccess('Image uploaded successfully');
    logInfo(`Image URL: ${response.data.image_url}`);
    logInfo(`Image Key: ${response.data.image_key}`);

    return response.data;
  } catch (error) {
    logError(`Image upload failed: ${error.message}`);
    throw error;
  }
}

// Step 4: Create anatomy quiz
async function createAnatomyQuiz(imageData) {
  logSection('Step 4: Create Anatomy Quiz');

  try {
    const quizData = {
      title: 'Test Anatomy Quiz - Heart Structure',
      description: 'A comprehensive quiz about cardiac anatomy and heart structures',
      image_url: imageData.image_url,
      image_key: imageData.image_key,
      image_filename: imageData.image_filename,
      tags: [], // Add tag IDs if available
      questions: [
        {
          label: 'Sebutkan ruang jantung dengan dinding paling tebal',
          answer: 'Ventrikel Kiri',
          explanation: 'Ventrikel kiri memiliki dinding paling tebal karena harus memompa darah ke seluruh tubuh dengan tekanan tinggi',
          order: 0
        },
        {
          label: 'Katup yang terletak antara atrium kiri dan ventrikel kiri adalah?',
          answer: 'Katup Mitral',
          explanation: 'Katup mitral (bikuspid) terletak antara atrium kiri dan ventrikel kiri, mencegah aliran balik darah',
          order: 1
        },
        {
          label: 'Pembuluh darah yang membawa darah teroksigenasi dari paru-paru ke jantung',
          answer: 'Vena Pulmonalis',
          explanation: 'Vena pulmonalis adalah satu-satunya vena yang membawa darah teroksigenasi',
          order: 2
        }
      ],
      status: 'draft'
    };

    const response = await makeRequest('/admin/v1/anatomy/quizzes', {
      method: 'POST',
      body: quizData
    });

    createdQuizId = response.data.id;
    logSuccess(`Quiz created successfully with ID: ${createdQuizId}`);
    logInfo(`Title: ${response.data.title}`);
    logInfo(`Status: ${response.data.status}`);
    logInfo(`Questions: ${response.data.questionCount || response.data.anatomy_questions?.length || 0}`);

    return response.data;
  } catch (error) {
    logError(`Quiz creation failed: ${error.message}`);
    throw error;
  }
}

// Step 5: Fetch created quiz
async function fetchQuiz(quizId) {
  logSection('Step 5: Fetch Quiz Details');

  try {
    const response = await makeRequest(`/admin/v1/anatomy/quizzes/${quizId}`, {
      method: 'GET'
    });

    logSuccess('Quiz fetched successfully');
    logInfo(`Title: ${response.data.title}`);
    logInfo(`Description: ${response.data.description}`);
    logInfo(`Status: ${response.data.status}`);
    logInfo(`Questions count: ${response.data.questionCount || response.data.anatomy_questions?.length || 0}`);

    return response.data;
  } catch (error) {
    logError(`Quiz fetch failed: ${error.message}`);
    throw error;
  }
}

// Step 6: Update quiz
async function updateQuiz(quizId, quiz) {
  logSection('Step 6: Update Quiz');

  try {
    const updateData = {
      title: 'Updated Test Quiz - Advanced Heart Anatomy',
      description: 'Updated description with more details about cardiac structures',
      image_url: quiz.image_url,
      image_key: quiz.image_key,
      image_filename: quiz.image_filename,
      tags: quiz.tags || [],
      questions: [
        ...quiz.anatomy_questions.map(q => ({
          id: q.id,
          label: q.label,
          answer: q.answer,
          explanation: q.explanation,
          order: q.order
        })),
        {
          label: 'Lapisan otot jantung yang paling tebal adalah?',
          answer: 'Miokardium',
          explanation: 'Miokardium adalah lapisan otot jantung yang bertanggung jawab untuk kontraksi',
          order: 3
        }
      ],
      status: quiz.status
    };

    const response = await makeRequest(`/admin/v1/anatomy/quizzes/${quizId}`, {
      method: 'PUT',
      body: updateData
    });

    logSuccess('Quiz updated successfully');
    logInfo(`New title: ${response.data.title}`);
    logInfo(`Questions count: ${response.data.questionCount || response.data.anatomy_questions?.length || 0}`);

    return response.data;
  } catch (error) {
    logError(`Quiz update failed: ${error.message}`);
    throw error;
  }
}

// Step 7: Toggle status (draft -> published)
async function toggleQuizStatus(quizId, quiz) {
  logSection('Step 7: Toggle Quiz Status (Draft → Published)');

  try {
    const newStatus = quiz.status === 'draft' ? 'published' : 'draft';

    const response = await makeRequest(`/admin/v1/anatomy/quizzes/${quizId}`, {
      method: 'PUT',
      body: {
        ...quiz,
        title: quiz.title,
        description: quiz.description,
        image_url: quiz.image_url,
        image_key: quiz.image_key,
        image_filename: quiz.image_filename,
        tags: quiz.tags || [],
        questions: quiz.anatomy_questions.map(q => ({
          id: q.id,
          label: q.label,
          answer: q.answer,
          explanation: q.explanation,
          order: q.order
        })),
        status: newStatus
      }
    });

    logSuccess(`Status toggled: ${quiz.status} → ${newStatus}`);
    logInfo(`Current status: ${response.data.status}`);

    return response.data;
  } catch (error) {
    logError(`Status toggle failed: ${error.message}`);
    throw error;
  }
}

// Step 8: List all quizzes
async function listAllQuizzes() {
  logSection('Step 8: List All Quizzes');

  try {
    const response = await makeRequest('/admin/v1/anatomy/quizzes', {
      method: 'GET'
    });

    logSuccess(`Found ${response.data.length} quiz(zes)`);

    response.data.forEach((quiz, index) => {
      console.log(`\n${index + 1}. ${quiz.title}`);
      logInfo(`   ID: ${quiz.id} | Status: ${quiz.status} | Questions: ${quiz.questionCount || 0}`);
    });

    return response.data;
  } catch (error) {
    logError(`List quizzes failed: ${error.message}`);
    throw error;
  }
}

// Step 9: Delete quiz (soft delete)
async function deleteQuiz(quizId) {
  logSection('Step 9: Delete Quiz (Soft Delete)');

  try {
    const response = await makeRequest(`/admin/v1/anatomy/quizzes/${quizId}`, {
      method: 'DELETE'
    });

    logSuccess('Quiz soft deleted (deactivated) successfully');
    logInfo(response.message);

    return response;
  } catch (error) {
    logError(`Quiz deletion failed: ${error.message}`);
    throw error;
  }
}

// Step 10: Hard delete quiz
async function hardDeleteQuiz(quizId) {
  logSection('Step 10: Delete Quiz (Hard Delete)');

  try {
    const response = await makeRequest(`/admin/v1/anatomy/quizzes/${quizId}?hardDelete=true`, {
      method: 'DELETE'
    });

    logSuccess('Quiz permanently deleted successfully');
    logInfo(response.message);

    return response;
  } catch (error) {
    logError(`Quiz hard deletion failed: ${error.message}`);
    throw error;
  }
}

// Cleanup
function cleanup(imagePath) {
  logSection('Cleanup');

  try {
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
      logSuccess('Test image file removed');
    }
  } catch (error) {
    logError(`Cleanup failed: ${error.message}`);
  }
}

// Main test runner
async function runTests() {
  console.clear();
  log('\n🧪 ANATOMY QUIZ ADMIN PANEL - CRUD OPERATIONS TEST\n', 'cyan');
  log('This script will test all admin operations:', 'yellow');
  log('  1. Login as admin', 'yellow');
  log('  2. Upload image', 'yellow');
  log('  3. Create quiz', 'yellow');
  log('  4. Fetch quiz', 'yellow');
  log('  5. Update quiz', 'yellow');
  log('  6. Toggle status', 'yellow');
  log('  7. List all quizzes', 'yellow');
  log('  8. Soft delete', 'yellow');
  log('  9. Hard delete', 'yellow');
  log('  10. Cleanup\n', 'yellow');

  let testImagePath = null;

  try {
    // Step 1: Login
    const loginSuccess = await loginAsAdmin();
    if (!loginSuccess) {
      throw new Error('Cannot proceed without authentication');
    }

    // Step 2: Create test image
    testImagePath = createTestImage();

    // Step 3: Upload image
    const imageData = await uploadImage(testImagePath);

    // Step 4: Create quiz
    const createdQuiz = await createAnatomyQuiz(imageData);

    // Step 5: Fetch quiz
    const fetchedQuiz = await fetchQuiz(createdQuizId);

    // Step 6: Update quiz
    const updatedQuiz = await updateQuiz(createdQuizId, fetchedQuiz);

    // Step 7: Toggle status
    const publishedQuiz = await toggleQuizStatus(createdQuizId, updatedQuiz);

    // Step 8: List all quizzes
    await listAllQuizzes();

    // Step 9: Soft delete
    await deleteQuiz(createdQuizId);

    // Verify soft delete by trying to fetch
    logSection('Verify Soft Delete');
    try {
      await fetchQuiz(createdQuizId);
      logInfo('Quiz still accessible after soft delete (expected behavior)');
    } catch (error) {
      logError('Quiz not accessible after soft delete');
    }

    // Step 10: Hard delete
    await hardDeleteQuiz(createdQuizId);

    // Final summary
    logSection('✅ TEST SUMMARY');
    logSuccess('All CRUD operations completed successfully!');
    logInfo('Operations tested:');
    console.log('  ✓ Create anatomy quiz');
    console.log('  ✓ Read/Fetch quiz details');
    console.log('  ✓ Update quiz content');
    console.log('  ✓ Toggle quiz status (draft ↔ published)');
    console.log('  ✓ List all quizzes');
    console.log('  ✓ Soft delete (deactivate)');
    console.log('  ✓ Hard delete (permanent)');

  } catch (error) {
    logSection('❌ TEST FAILED');
    logError(`Error: ${error.message}`);
    console.error(error);
  } finally {
    // Cleanup
    if (testImagePath) {
      cleanup(testImagePath);
    }
  }
}

// Run the tests
runTests();
