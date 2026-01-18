import axios from 'axios';
import fs from 'fs';
import path from 'path';

const API_URL = 'http://localhost:5000/api/v1/html-to-docx';

const testHtml = `<p>asdasdaasdasda</p><p><br></p><img src="http://localhost:5000/api/v1/blobs/34" alt="Fazz Year-End 2025 - RAW08968.jpg" data-name="Fazz Year-End 2025 - RAW08968.jpg" data-url="http://localhost:5000/api/v1/blobs/34"><img src="http://localhost:5000/api/v1/blobs/2" alt="BlockNote image" width="227" data-name="BlockNote image" data-url="http://localhost:5000/api/v1/blobs/2" data-preview-width="227"><p></p>`;

async function testWordExport() {
  console.log('🧪 Testing Word Export with Blob Images...\n');
  console.log('Test HTML:', testHtml);
  console.log('\n📤 Sending request to:', API_URL);

  try {
    const startTime = Date.now();

    const response = await axios.post(
      API_URL,
      {
        htmlContent: testHtml,
        fileName: 'test-export-with-images'
      },
      {
        responseType: 'arraybuffer',
        timeout: 30000, // 30 second timeout
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    const duration = Date.now() - startTime;
    console.log(`\n✅ Export successful in ${duration}ms`);

    // Save the file
    const outputPath = path.join(process.cwd(), 'test-export-with-images.docx');
    fs.writeFileSync(outputPath, response.data);

    console.log(`\n📄 Word document saved to: ${outputPath}`);
    console.log(`📊 File size: ${(response.data.length / 1024).toFixed(2)} KB`);
    console.log('\n✅ Test completed successfully!');
    console.log('👉 Open the file to verify images are visible');

  } catch (error) {
    console.error('\n❌ Test failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data.toString());
    } else if (error.request) {
      console.error('No response received from server');
      console.error('Make sure backend is running on http://localhost:5000');
    } else {
      console.error('Error:', error.message);
    }
    process.exit(1);
  }
}

// Run the test
testWordExport();
