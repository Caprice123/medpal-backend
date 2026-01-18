/**
 * Anatomy Quiz Feature - Backend Endpoint Testing Script
 *
 * This script tests all anatomy quiz endpoints to verify:
 * - Route registration
 * - Authentication/authorization
 * - Basic functionality
 *
 * Prerequisites:
 * - Backend server running on port 5000
 * - Valid admin and user accounts
 * - Test anatomy image file
 */

import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://localhost:5000';

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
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

function logWarning(message) {
  log(`⚠ ${message}`, 'yellow');
}

// Test configuration
const testConfig = {
  adminEmail: 'admin@example.com',
  adminPassword: 'admin123',
  userEmail: 'user@example.com',
  userPassword: 'user123',
  testImagePath: 'test-anatomy-image.jpg' // You need to provide this
};

let adminToken = '';
let userToken = '';
let createdQuizId = null;
let sessionId = null;

// Test 1: Health Check
async function testHealthCheck() {
  logInfo('\n=== Test 1: Health Check ===');
  try {
    const response = await axios.get(`${BASE_URL}/api/health`);
    if (response.data.status === 'ok') {
      logSuccess('Health check passed');
      return true;
    } else {
      logError('Health check failed: Invalid status');
      return false;
    }
  } catch (error) {
    logError(`Health check failed: ${error.message}`);
    return false;
  }
}

// Test 2: Admin Login
async function testAdminLogin() {
  logInfo('\n=== Test 2: Admin Login ===');
  try {
    const response = await axios.post(`${BASE_URL}/api/login`, {
      email: testConfig.adminEmail,
      password: testConfig.adminPassword
    });

    if (response.data.success && response.data.data.token) {
      adminToken = response.data.data.token;
      logSuccess('Admin login successful');
      return true;
    } else {
      logError('Admin login failed: No token received');
      return false;
    }
  } catch (error) {
    logError(`Admin login failed: ${error.response?.data?.message || error.message}`);
    logWarning('Make sure admin account exists with correct credentials');
    return false;
  }
}

// Test 3: User Login
async function testUserLogin() {
  logInfo('\n=== Test 3: User Login ===');
  try {
    const response = await axios.post(`${BASE_URL}/api/login`, {
      email: testConfig.userEmail,
      password: testConfig.userPassword
    });

    if (response.data.success && response.data.data.token) {
      userToken = response.data.data.token;
      logSuccess('User login successful');
      return true;
    } else {
      logError('User login failed: No token received');
      return false;
    }
  } catch (error) {
    logError(`User login failed: ${error.response?.data?.message || error.message}`);
    logWarning('Make sure user account exists with correct credentials');
    return false;
  }
}

// Test 4: Admin - Generate Questions from Image
async function testGenerateQuestionsFromImage() {
  logInfo('\n=== Test 4: Admin - Generate Questions from Image ===');

  if (!fs.existsSync(testConfig.testImagePath)) {
    logWarning('Test image not found - skipping AI generation test');
    logInfo('To test this endpoint, place a test anatomy image at: ' + testConfig.testImagePath);
    return null;
  }

  try {
    const formData = new FormData();
    formData.append('image', fs.createReadStream(testConfig.testImagePath));
    formData.append('questionCount', '5');

    const response = await axios.post(
      `${BASE_URL}/admin/v1/anatomy/generate-from-image`,
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          'Authorization': `Bearer ${adminToken}`
        }
      }
    );

    if (response.data.success && response.data.data.questions) {
      logSuccess(`Generated ${response.data.data.questions.length} questions`);
      logInfo(`Image URL: ${response.data.data.image_url.substring(0, 50)}...`);
      return response.data.data;
    } else {
      logError('Question generation failed: Invalid response');
      return null;
    }
  } catch (error) {
    logError(`Question generation failed: ${error.response?.data?.message || error.message}`);
    return null;
  }
}

// Test 5: Admin - Create Quiz
async function testCreateQuiz(generatedData) {
  logInfo('\n=== Test 5: Admin - Create Quiz ===');

  // If no generated data, create sample quiz
  const quizData = generatedData ? {
    title: 'Test Anatomy Quiz - Heart',
    description: 'Generated by AI test script',
    image_url: generatedData.image_url,
    image_key: generatedData.image_key,
    image_filename: generatedData.image_filename,
    tags: [1, 2],
    questions: generatedData.questions,
    status: 'published'
  } : {
    title: 'Test Anatomy Quiz - Sample',
    description: 'Manual test data',
    image_url: 'https://example.com/sample.jpg',
    image_key: 'anatomy-images/sample.jpg',
    image_filename: 'sample.jpg',
    tags: [],
    questions: [
      {
        question: 'Struktur yang ditunjuk adalah?',
        answer: 'Ventrikel Kiri',
        explanation: 'Ventrikel kiri adalah ruang jantung yang memompa darah ke seluruh tubuh.',
        order: 0
      }
    ],
    status: 'published'
  };

  try {
    const response = await axios.post(
      `${BASE_URL}/admin/v1/anatomy/quizzes`,
      quizData,
      {
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data.success && response.data.data.id) {
      createdQuizId = response.data.data.id;
      logSuccess(`Quiz created with ID: ${createdQuizId}`);
      logInfo(`Title: ${response.data.data.title}`);
      logInfo(`Questions: ${response.data.data.questionCount}`);
      return true;
    } else {
      logError('Quiz creation failed: Invalid response');
      return false;
    }
  } catch (error) {
    logError(`Quiz creation failed: ${error.response?.data?.message || error.message}`);
    if (error.response?.data) {
      console.log(error.response.data);
    }
    return false;
  }
}

// Test 6: Admin - Get All Quizzes
async function testGetAdminQuizzes() {
  logInfo('\n=== Test 6: Admin - Get All Quizzes ===');
  try {
    const response = await axios.get(
      `${BASE_URL}/admin/v1/anatomy/quizzes`,
      {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      }
    );

    if (response.data.success && Array.isArray(response.data.data)) {
      logSuccess(`Retrieved ${response.data.data.length} quizzes`);
      return true;
    } else {
      logError('Get admin quizzes failed: Invalid response');
      return false;
    }
  } catch (error) {
    logError(`Get admin quizzes failed: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 7: Admin - Get Quiz Detail
async function testGetQuizDetail() {
  logInfo('\n=== Test 7: Admin - Get Quiz Detail ===');

  if (!createdQuizId) {
    logWarning('No quiz ID available - skipping test');
    return null;
  }

  try {
    const response = await axios.get(
      `${BASE_URL}/admin/v1/anatomy/quizzes/${createdQuizId}`,
      {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      }
    );

    if (response.data.success && response.data.data.id) {
      logSuccess(`Retrieved quiz details for ID: ${createdQuizId}`);
      logInfo(`Questions: ${response.data.data.questions?.length || 0}`);
      return true;
    } else {
      logError('Get quiz detail failed: Invalid response');
      return false;
    }
  } catch (error) {
    logError(`Get quiz detail failed: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 8: User - Get Published Quizzes
async function testGetUserQuizzes() {
  logInfo('\n=== Test 8: User - Get Published Quizzes ===');
  try {
    const response = await axios.get(
      `${BASE_URL}/api/v1/anatomy/quizzes`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );

    if (response.data.success && Array.isArray(response.data.data)) {
      logSuccess(`Retrieved ${response.data.data.length} published quizzes`);
      return true;
    } else {
      logError('Get user quizzes failed: Invalid response');
      return false;
    }
  } catch (error) {
    logError(`Get user quizzes failed: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Test 9: User - Start Quiz
async function testStartQuiz() {
  logInfo('\n=== Test 9: User - Start Quiz ===');

  if (!createdQuizId) {
    logWarning('No quiz ID available - skipping test');
    return null;
  }

  try {
    const response = await axios.post(
      `${BASE_URL}/api/v1/anatomy/quizzes/${createdQuizId}/start`,
      {},
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );

    if (response.data.success && response.data.data.quiz) {
      sessionId = response.data.data.quiz.sessionId;
      logSuccess(`Quiz started with session ID: ${sessionId}`);
      logInfo(`Total questions: ${response.data.data.quiz.totalQuestions}`);
      logInfo(`Credits used: ${response.data.data.quiz.creditsUsed}`);
      return true;
    } else {
      logError('Start quiz failed: Invalid response');
      return false;
    }
  } catch (error) {
    logError(`Start quiz failed: ${error.response?.data?.message || error.message}`);
    if (error.response?.data?.message === 'Insufficient credits') {
      logWarning('User needs credits or subscription to start quiz');
    }
    return false;
  }
}

// Test 10: User - Submit Answers
async function testSubmitAnswers() {
  logInfo('\n=== Test 10: User - Submit Answers ===');

  if (!sessionId) {
    logWarning('No session ID available - skipping test');
    return null;
  }

  try {
    // Get the session questions first to know what to answer
    const answersData = {
      answers: [
        {
          questionId: 1, // This would be the actual question ID from the session
          userAnswer: 'Ventrikel Kiri'
        }
      ]
    };

    const response = await axios.post(
      `${BASE_URL}/api/v1/anatomy/sessions/${sessionId}/submit`,
      answersData,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data.success && response.data.data) {
      logSuccess('Answers submitted successfully');
      logInfo(`Score: ${response.data.data.score}%`);
      logInfo(`Correct: ${response.data.data.correct_questions}/${response.data.data.total_questions}`);
      return true;
    } else {
      logError('Submit answers failed: Invalid response');
      return false;
    }
  } catch (error) {
    logError(`Submit answers failed: ${error.response?.data?.message || error.message}`);
    if (error.response?.data) {
      console.log(error.response.data);
    }
    return false;
  }
}

// Test 11: Admin - Delete Quiz (Cleanup)
async function testDeleteQuiz() {
  logInfo('\n=== Test 11: Admin - Delete Quiz (Cleanup) ===');

  if (!createdQuizId) {
    logWarning('No quiz ID available - skipping cleanup');
    return null;
  }

  try {
    const response = await axios.delete(
      `${BASE_URL}/admin/v1/anatomy/quizzes/${createdQuizId}?hardDelete=false`,
      {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      }
    );

    if (response.data.success) {
      logSuccess('Quiz deleted successfully (soft delete)');
      return true;
    } else {
      logError('Delete quiz failed: Invalid response');
      return false;
    }
  } catch (error) {
    logError(`Delete quiz failed: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Main test runner
async function runAllTests() {
  log('\n╔═══════════════════════════════════════════════════════════╗', 'blue');
  log('║   Anatomy Quiz Feature - Backend API Test Suite          ║', 'blue');
  log('╚═══════════════════════════════════════════════════════════╝', 'blue');

  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    skipped: 0
  };

  // Run tests sequentially
  const tests = [
    { name: 'Health Check', fn: testHealthCheck },
    { name: 'Admin Login', fn: testAdminLogin },
    { name: 'User Login', fn: testUserLogin },
    { name: 'Generate Questions from Image', fn: testGenerateQuestionsFromImage },
    { name: 'Create Quiz', fn: async (data) => await testCreateQuiz(data) },
    { name: 'Get Admin Quizzes', fn: testGetAdminQuizzes },
    { name: 'Get Quiz Detail', fn: testGetQuizDetail },
    { name: 'Get User Quizzes', fn: testGetUserQuizzes },
    { name: 'Start Quiz', fn: testStartQuiz },
    { name: 'Submit Answers', fn: testSubmitAnswers },
    { name: 'Delete Quiz', fn: testDeleteQuiz }
  ];

  let generatedData = null;

  for (const test of tests) {
    results.total++;

    try {
      let result;
      if (test.name === 'Generate Questions from Image') {
        result = await test.fn();
        generatedData = result;
      } else if (test.name === 'Create Quiz') {
        result = await test.fn(generatedData);
      } else {
        result = await test.fn();
      }

      if (result === true) {
        results.passed++;
      } else if (result === false) {
        results.failed++;
      } else {
        results.skipped++;
      }
    } catch (error) {
      results.failed++;
      logError(`Unexpected error in ${test.name}: ${error.message}`);
    }
  }

  // Print summary
  log('\n╔═══════════════════════════════════════════════════════════╗', 'blue');
  log('║                      Test Summary                         ║', 'blue');
  log('╚═══════════════════════════════════════════════════════════╝', 'blue');
  log(`\nTotal Tests: ${results.total}`);
  logSuccess(`Passed: ${results.passed}`);
  logError(`Failed: ${results.failed}`);
  logWarning(`Skipped: ${results.skipped}`);

  const successRate = ((results.passed / results.total) * 100).toFixed(1);
  log(`\nSuccess Rate: ${successRate}%`, successRate >= 80 ? 'green' : 'red');

  if (results.failed > 0) {
    logWarning('\nSome tests failed. Check the output above for details.');
  } else if (results.skipped > 0) {
    logInfo('\nSome tests were skipped due to missing prerequisites.');
  } else {
    logSuccess('\n🎉 All tests passed! Backend implementation is working correctly.');
  }
}

// Run tests
runAllTests().catch(error => {
  logError(`\nFatal error: ${error.message}`);
  process.exit(1);
});
