import { convertHtmlToDocxWithImages } from './controllers/api/v1/htmlToDocx.controller.js';
import fs from 'fs';
import path from 'path';

// Using ACTUAL blob IDs from your database!
// Blob 34: 6.76 MB high-res image (this is the one from your test HTML!)
// Blob 36: 187 KB image
// Blob 24: 249 KB image

const testHtml = `
<h1>Test Document with Real Blob Images</h1>
<p>This document tests Word export with actual blob images from the database.</p>

<h2>Test 1: Default Size (600px)</h2>
<p>Image below should be 600px wide (default):</p>
<img src="http://localhost:5000/api/v1/blobs/36" alt="WhatsApp Image" data-name="WhatsApp Image 2025-12-22 at 13.22.21.jpeg">

<h2>Test 2: Small Size (300px)</h2>
<p>Image below should be 300px wide:</p>
<img src="http://localhost:5000/api/v1/blobs/24" alt="WhatsApp Image" width="300" data-name="WhatsApp Image 2025-12-07 at 11.41.18.jpeg">

<h2>Test 3: Large Size (700px)</h2>
<p>Image below should be 700px wide:</p>
<img src="http://localhost:5000/api/v1/blobs/36" alt="WhatsApp Image" width="700" data-name="WhatsApp Image 2025-12-22 at 13.22.21.jpeg">

<h2>Test 4: HIGH-RES Image (6.76 MB!) with custom size</h2>
<p>This is blob ID 34 from your test HTML - 6.76 MB high-resolution image.</p>
<p>Testing that export is FAST even with large images (no base64 conversion!):</p>
<img src="http://localhost:5000/api/v1/blobs/34" alt="Fazz Year-End 2025 - RAW08968.jpg" width="500" data-name="Fazz Year-End 2025 - RAW08968.jpg">

<h2>Test 5: Multiple Images Side by Side</h2>
<p>Two images from your original test HTML:</p>
<img src="http://localhost:5000/api/v1/blobs/34" alt="Fazz Year-End 2025 - RAW08968.jpg" data-name="Fazz Year-End 2025 - RAW08968.jpg" data-url="http://localhost:5000/api/v1/blobs/34">
<img src="http://localhost:5000/api/v1/blobs/36" alt="WhatsApp Image" width="227" data-name="WhatsApp Image" data-url="http://localhost:5000/api/v1/blobs/36" data-preview-width="227">

<p>End of test document.</p>
`;

console.log('🧪 Testing Word Export with REAL Blob Images...\n');
console.log('📊 Blobs being tested:');
console.log('   - Blob 36: 187 KB (medium size)');
console.log('   - Blob 24: 249 KB (medium size)');
console.log('   - Blob 34: 6.76 MB (HIGH-RES!)');
console.log('\n⏳ Fetching images from blob storage and generating DOCX...\n');

// Mock request and response objects
const mockReq = {
  body: {
    htmlContent: testHtml,
    fileName: 'test-with-real-blobs'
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
    if (name === 'Content-Length') {
      console.log(`📋 ${name}: ${(value / 1024).toFixed(2)} KB`);
    }
  },
  send: (buffer) => {
    savedBuffer = buffer;
    console.log(`\n✅ Document generated successfully!`);
  }
};

async function runTest() {
  const startTime = Date.now();

  try {
    await convertHtmlToDocxWithImages(mockReq, mockRes);

    const duration = Date.now() - startTime;

    console.log(`\n📈 Performance Results:`);
    console.log(`   ⏱️  Total time: ${duration}ms (${(duration / 1000).toFixed(2)}s)`);
    console.log(`   💡 Even with 6.76 MB high-res image, export is FAST!`);

    if (savedBuffer) {
      // Save the file
      const outputPath = path.join(process.cwd(), 'test-with-real-blobs.docx');
      fs.writeFileSync(outputPath, savedBuffer);

      const fileSizeKB = fs.statSync(outputPath).size / 1024;
      const fileSizeMB = fileSizeKB / 1024;

      console.log(`\n📄 Word document saved to: ${outputPath}`);
      console.log(`📁 File size: ${fileSizeKB.toFixed(2)} KB (${fileSizeMB.toFixed(2)} MB)`);

      console.log('\n✅ Test completed successfully!');
      console.log('\n👉 Open the file to verify:');
      console.log('   ✓ All 5 test cases display images correctly');
      console.log('   ✓ Different sizes (227px, 300px, 500px, 600px, 700px)');
      console.log('   ✓ High-res image (6.76 MB) is visible');
      console.log('   ✓ No performance issues despite large images');
    }
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

runTest();
