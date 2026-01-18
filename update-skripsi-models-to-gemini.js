import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const updateModelsToGemini = async () => {
  try {
    console.log('Updating Skripsi Builder AI models to Gemini...\n')

    const modelUpdates = [
      {
        key: 'ai_researcher_model',
        value: 'gemini-2.5-flash',
        description: 'AI model for AI Researcher'
      },
      {
        key: 'paraphraser_model',
        value: 'gemini-2.5-flash',
        description: 'AI model for Paraphraser'
      },
      {
        key: 'diagram_builder_model',
        value: 'gemini-2.5-flash',
        description: 'AI model for Diagram Builder'
      }
    ]

    console.log('Updating model constants to Gemini:')
    for (const update of modelUpdates) {
      await prisma.$executeRaw`
        INSERT INTO skripsi_constants (key, value, description, created_at, updated_at)
        VALUES (${update.key}, ${update.value}, ${update.description}, NOW(), NOW())
        ON CONFLICT (key)
        DO UPDATE SET
          value = ${update.value},
          description = ${update.description},
          updated_at = NOW()
      `
      console.log(`✓ ${update.key} = ${update.value}`)
    }

    console.log('\n✅ AI models updated to Gemini successfully!')
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

updateModelsToGemini()
