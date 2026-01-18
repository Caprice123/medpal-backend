import prisma from './prisma/client.js';

async function checkPrompt() {
  try {
    const constant = await prisma.constants.findFirst({
      where: { key: 'skripsi_diagram_builder_prompt' }
    });

    if (constant) {
      console.log('=== CURRENT SYSTEM PROMPT ===');
      console.log(constant.value);
      console.log('\n=== PROMPT LENGTH ===');
      console.log(constant.value.length, 'characters');
    } else {
      console.log('System prompt NOT FOUND in database');
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkPrompt();
