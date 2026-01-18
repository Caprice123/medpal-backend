import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const addSystemPrompts = async () => {
  try {
    console.log('Adding System Prompt constants for Skripsi Builder...\n')

    const newConstants = [
      {
        key: 'ai_researcher_system_prompt',
        value: 'Kamu adalah AI Research Assistant yang membantu mahasiswa dalam menulis skripsi. Tugasmu adalah melakukan research mendalam, memberikan informasi yang akurat dan terstruktur, serta menyertakan referensi yang relevan. Selalu gunakan bahasa Indonesia yang baik dan formal.',
        description: 'System prompt for AI Researcher'
      },
      {
        key: 'paraphraser_system_prompt',
        value: 'Kamu adalah AI Paraphraser yang membantu mahasiswa menulis ulang teks dengan bahasa yang berbeda namun tetap mempertahankan makna asli. Gunakan bahasa Indonesia yang baik, formal, dan akademis. Pastikan hasil paraphrase bebas dari plagiarisme.',
        description: 'System prompt for Paraphraser'
      },
      {
        key: 'diagram_builder_system_prompt',
        value: 'Kamu adalah AI Diagram Builder yang membantu mahasiswa membuat diagram dan visualisasi untuk skripsi mereka. Buatlah diagram yang jelas, informatif, dan mudah dipahami. Gunakan format yang sesuai dengan standar akademis.',
        description: 'System prompt for Diagram Builder'
      }
    ]

    console.log('Adding system prompt constants:')
    for (const constant of newConstants) {
      await prisma.$executeRaw`
        INSERT INTO skripsi_constants (key, value, description, created_at, updated_at)
        VALUES (${constant.key}, ${constant.value}, ${constant.description}, NOW(), NOW())
        ON CONFLICT (key)
        DO UPDATE SET
          value = ${constant.value},
          description = ${constant.description},
          updated_at = NOW()
      `
      console.log(`✓ ${constant.key}`)
    }

    console.log('\n✅ System prompt constants added successfully!')
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

addSystemPrompts()
