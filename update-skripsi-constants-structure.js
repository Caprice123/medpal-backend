import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const updateSkripsiConstants = async () => {
  try {
    console.log('Updating Skripsi Builder constants structure...\n')

    // New structure with basic info and per-subfeature settings
    const constants = [
      // Basic Information
      {
        key: 'skripsi_builder_title',
        value: 'Skripsi Builder',
        description: 'Feature title for Skripsi Builder'
      },
      {
        key: 'skripsi_builder_description',
        value: 'AI-powered skripsi writing assistant dengan multiple tabs untuk research, paraphrasing, dan diagram building',
        description: 'Feature description for Skripsi Builder'
      },

      // AI Researcher Configuration
      {
        key: 'ai_researcher_max_tabs',
        value: '3',
        description: 'Maximum number of AI Researcher tabs (1-3)'
      },
      {
        key: 'ai_researcher_model',
        value: 'gpt-4',
        description: 'AI model for AI Researcher'
      },
      {
        key: 'ai_researcher_credits',
        value: '1',
        description: 'Credits per message for AI Researcher'
      },
      {
        key: 'ai_researcher_enabled',
        value: 'true',
        description: 'Enable/disable AI Researcher feature'
      },

      // Paraphraser Configuration
      {
        key: 'paraphraser_model',
        value: 'gpt-4',
        description: 'AI model for Paraphraser'
      },
      {
        key: 'paraphraser_credits',
        value: '1',
        description: 'Credits per message for Paraphraser'
      },
      {
        key: 'paraphraser_enabled',
        value: 'true',
        description: 'Enable/disable Paraphraser feature'
      },

      // Diagram Builder Configuration
      {
        key: 'diagram_builder_model',
        value: 'gpt-4',
        description: 'AI model for Diagram Builder'
      },
      {
        key: 'diagram_builder_credits',
        value: '1',
        description: 'Credits per message for Diagram Builder'
      },
      {
        key: 'diagram_builder_enabled',
        value: 'true',
        description: 'Enable/disable Diagram Builder feature'
      }
    ]

    console.log('Adding/Updating constants:')
    for (const constant of constants) {
      await prisma.$executeRaw`
        INSERT INTO skripsi_constants (key, value, description, created_at, updated_at)
        VALUES (${constant.key}, ${constant.value}, ${constant.description}, NOW(), NOW())
        ON CONFLICT (key)
        DO UPDATE SET
          value = ${constant.value},
          description = ${constant.description},
          updated_at = NOW()
      `
      console.log(`✓ ${constant.key} = ${constant.value}`)
    }

    // Remove old constants
    console.log('\nRemoving old constants:')
    const oldKeys = [
      'credits_per_message',
      'max_ai_researcher_tabs',
      'ai_model',
      'enable_paraphraser',
      'enable_diagram_builder'
    ]

    for (const key of oldKeys) {
      await prisma.$executeRaw`DELETE FROM skripsi_constants WHERE key = ${key}`
      console.log(`✓ Removed ${key}`)
    }

    console.log('\n✅ Skripsi Builder constants structure updated successfully!')
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

updateSkripsiConstants()
