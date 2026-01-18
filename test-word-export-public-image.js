import { convertHtmlToDocxWithImages } from './controllers/api/v1/htmlToDocx.controller.js';
import fs from 'fs';
import path from 'path';

// Test with a real publicly accessible image
const testHtml = `
<h1>Test Document with Images</h1>
<p>This is a test paragraph with some text.</p>
<p><br></p>
<img src="https://picsum.photos/600/400" alt="Random image 1">
<p>Another paragraph between images.</p>
<img src="https://picsum.photos/400/300" alt="Random image 2" width="300">
<p>Image above should be 300px wide (200px height maintaining 3:2 ratio).</p>
<img src="https://picsum.photos/800/600" alt="Random image 3" width="700">
<p>Image above should be 700px wide (467px height).</p>
<p>End of document.</p>
`;

console.log('🧪 Testing Word Export with Public Images...\n');
console.log('Test HTML:', testHtml);
console.log('\n⏳ Fetching and processing images...\n');

// Mock request and response objects
const mockReq = {
  body: {
    htmlContent: testHtml,
    fileName: 'test-with-public-images'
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
      const outputPath = path.join(process.cwd(), 'test-with-public-images.docx');
      fs.writeFileSync(outputPath, savedBuffer);

      console.log(`\n📄 Word document saved to: ${outputPath}`);
      console.log(`📁 File size on disk: ${(fs.statSync(outputPath).size / 1024).toFixed(2)} KB`);
      console.log('\n✅ Test completed successfully!');
      console.log('👉 Open the file to verify:');
      console.log('   - All 3 images are visible');
      console.log('   - Image 2 is smaller (300px width)');
      console.log('   - Image 3 is larger (700px width)');
      console.log('   - Image 1 uses default 600px width');
    }
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

runTest();
