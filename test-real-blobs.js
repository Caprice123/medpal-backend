import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function findRealBlobs() {
  console.log('🔍 Searching for actual blob IDs in database...\n');

  try {
    // Find recent blobs that are images
    const blobs = await prisma.blobs.findMany({
      where: {
        content_type: {
          startsWith: 'image/'
        }
      },
      orderBy: {
        created_at: 'desc'
      },
      take: 5,
      select: {
        id: true,
        content_type: true,
        byte_size: true,
        created_at: true,
        filename: true,
        key: true
      }
    });

    if (blobs.length === 0) {
      console.log('❌ No image blobs found in database');
      console.log('💡 Upload some images in the Skripsi Builder first');
      process.exit(1);
    }

    console.log(`✅ Found ${blobs.length} image blobs:\n`);
    blobs.forEach((blob, idx) => {
      console.log(`${idx + 1}. Blob ID: ${blob.id}`);
      console.log(`   Name: ${blob.filename || 'unnamed'}`);
      console.log(`   Type: ${blob.content_type}`);
      console.log(`   Size: ${(blob.byte_size / 1024).toFixed(2)} KB`);
      console.log(`   Created: ${blob.created_at.toLocaleString()}`);
      console.log('');
    });

    return blobs;

  } catch (error) {
    console.error('❌ Database error:', error.message);
    console.error(error.stack);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

findRealBlobs();
