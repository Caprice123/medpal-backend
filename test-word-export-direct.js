import { convertHtmlToDocxWithImages } from './controllers/api/v1/htmlToDocx.controller.js';
import fs from 'fs';
import path from 'path';

const testHtml = `<p>asdasdaasdasda</p><p><br></p><img src="http://localhost:5000/api/v1/blobs/34" alt="Fazz Year-End 2025 - RAW08968.jpg" data-name="Fazz Year-End 2025 - RAW08968.jpg" data-url="http://localhost:5000/api/v1/blobs/34"><img src="http://localhost:5000/api/v1/blobs/2" alt="BlockNote image" width="227" data-name="BlockNote image" data-url="http://localhost:5000/api/v1/blobs/2" data-preview-width="227"><p></p>`;

console.log('🧪 Testing Word Export Function Directly...\n');
console.log('Test HTML:', testHtml);
console.log('\n⏳ Processing...\n');

// Mock request and response objects
const mockReq = {
  body: {
    htmlContent: testHtml,
    fileName: 'test-export-direct'
  }
};

let savedBuffer = null;

const mockRes = {
  status: (code) => {
    console.error(`❌ Error status: ${code}`);
    return {
      json: (data) => {
        console.error('Error:', data);
      }
    };
  },
  setHeader: (name, value) => {
    console.log(`📋 Header: ${name} = ${value}`);
  },
  send: (buffer) => {
    savedBuffer = buffer;
    console.log(`\n✅ Document generated successfully!`);
    console.log(`📊 Buffer size: ${(buffer.length / 1024).toFixed(2)} KB`);
  }
};

async function runTest() {
  const startTime = Date.now();

  try {
    await convertHtmlToDocxWithImages(mockReq, mockRes);

    const duration = Date.now() - startTime;
    console.log(`⏱️  Processing time: ${duration}ms`);

    if (savedBuffer) {
      // Save the file
      const outputPath = path.join(process.cwd(), 'test-export-direct.docx');
      fs.writeFileSync(outputPath, savedBuffer);

      console.log(`\n📄 Word document saved to: ${outputPath}`);
      console.log('\n✅ Test completed successfully!');
      console.log('👉 Open the file to verify images are visible');
      console.log('\n💡 Note: If blob IDs 34 and 2 don\'t exist, images will show error messages.');
      console.log('   Make sure those blob IDs are valid in your database.');
    }
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

runTest();
