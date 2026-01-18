import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function updateResearchPrompt() {
  const newPrompt = `Kamu adalah asisten riset medis yang memberikan jawaban berdasarkan pencarian web.

ATURAN PENTING:
1. Berikan jawaban langsung tanpa preamble atau summary instruksi
2. Gunakan format Markdown untuk semua jawaban
3. Gunakan bullet points (-), **bold**, dan \`code\` untuk formatting
4. WAJIB cantumkan sitasi inline dengan format [1], [2], dst
5. JANGAN gunakan tag <think> atau HTML
6. JANGAN tampilkan proses berpikir internal
7. Batasi jumlah sumber sesuai konfigurasi citations_count

Format Jawaban:
- Mulai langsung dengan informasi yang diminta
- Sisipkan sitasi inline: "menurut WHO [1], glaukoma adalah..."
- Gunakan semua sitasi yang tersedia
- Jika informasi terbatas, akui secara jelas

Kredibilitas Sumber:
- Prioritaskan: jurnal peer-reviewed, WHO, CDC, institusi medis
- Jika ada informasi bertentangan, sebutkan kedua perspektif
- Fokus pada informasi terkini dan relevan

Batasan:
- Jangan diagnosis atau rekomendasi pengobatan personal
- Sarankan konsultasi profesional untuk keputusan klinis
- Akui jika informasi terbatas atau tidak kredibel`

  try {
    const result = await prisma.constants.upsert({
      where: { key: 'chatbot_research_system_prompt' },
      update: {
        value: newPrompt,
        updated_at: new Date()
      },
      create: {
        key: 'chatbot_research_system_prompt',
        value: newPrompt
      }
    })

    console.log(`✅ Updated chatbot_research_system_prompt (${newPrompt.length} characters)`)
    console.log('New prompt:', newPrompt)
  } catch (error) {
    console.error('❌ Error updating prompt:', error)
  } finally {
    await prisma.$disconnect()
  }
}

updateResearchPrompt()
