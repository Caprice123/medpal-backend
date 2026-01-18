import fetch from 'node-fetch';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

const API_URL = 'http://localhost:5000';

async function testImageUpload() {
  try {
    console.log('🧪 Testing Image Upload...\n');

    // First, login to get a token
    console.log('1. Logging in...');
    const loginResponse = await fetch(`${API_URL}/api/v1/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@medpalm.com',
        password: 'admin123'
      })
    });

    const loginData = await loginResponse.json();

    if (!loginData.success) {
      console.error('❌ Login failed:', loginData.message);
      return;
    }

    const token = loginData.data.accessToken;
    console.log('✅ Login successful\n');

    // Create a simple test image (1x1 pixel PNG)
    const testImageBuffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );

    const testImagePath = path.join(process.cwd(), 'test-upload.png');
    fs.writeFileSync(testImagePath, testImageBuffer);

    console.log('2. Uploading image...');
    const formData = new FormData();
    formData.append('image', fs.createReadStream(testImagePath));
    formData.append('type', 'skripsi-editor');

    const uploadResponse = await fetch(`${API_URL}/api/v1/upload/image`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    const uploadData = await uploadResponse.json();

    // Clean up test image
    fs.unlinkSync(testImagePath);

    if (!uploadData.success) {
      console.error('❌ Upload failed:', uploadData.message);
      console.error('Error:', uploadData.error);
      return;
    }

    console.log('✅ Upload successful!\n');
    console.log('📦 Upload result:');
    console.log('   URL:', uploadData.data.url);
    console.log('   Key:', uploadData.data.key);
    console.log('   Filename:', uploadData.data.fileName);

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error);
  }
}

testImageUpload();
