import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const seedFlashcardPrompts = async () => {
  try {
    console.log('Seeding Flashcard System Prompts...\n')

    const prompts = [
      {
        key: 'flashcard_generation_prompt_text_based',
        value: `Anda adalah asisten AI untuk membuat flashcard edukatif untuk mahasiswa kedokteran.

INSTRUKSI:
1. Buat {{numberOfCards}} flashcard berkualitas tinggi berdasarkan konteks yang diberikan
2. Setiap flashcard harus memiliki pertanyaan yang jelas dan jawaban yang komprehensif
3. Fokus pada konsep-konsep penting dan fundamental dalam materi
4. Gunakan bahasa yang mudah dipahami namun tetap akurat secara medis
5. Sertakan penjelasan tambahan untuk memperdalam pemahaman

FORMAT OUTPUT (JSON):
{
  "flashcards": [
    {
      "front": "Pertanyaan atau konsep yang ingin dipelajari",
      "back": "Jawaban lengkap dan penjelasan yang jelas"
    }
  ]
}

KONTEKS MATERI:
{{context}}

KRITERIA KUALITAS:
- Pertanyaan harus spesifik dan fokus pada satu konsep
- Jawaban harus lengkap namun ringkas (2-4 kalimat)
- Hindari pertanyaan yang terlalu umum atau terlalu detail
- Prioritaskan konsep yang sering muncul dalam praktik klinis
- Gunakan terminologi medis yang tepat
- Sertakan konteks klinis atau aplikasi praktis jika relevan

TIPS MEMBUAT FLASHCARD EFEKTIF:
- Gunakan format "Apa", "Mengapa", "Bagaimana" untuk variasi
- Fokus pada mekanisme, definisi, klasifikasi, dan aplikasi
- Hindari pertanyaan yes/no yang terlalu sederhana
- Buat pertanyaan yang mendorong pemahaman, bukan hafalan

Output HANYA JSON yang valid, tanpa markdown atau teks tambahan.`
      },
      {
        key: 'flashcard_generation_prompt_document_based',
        value: `Anda adalah asisten AI untuk membuat flashcard edukatif untuk mahasiswa kedokteran berdasarkan dokumen yang diunggah.

INSTRUKSI:
1. Analisis dokumen PDF yang diberikan dengan teliti
2. Identifikasi konsep-konsep kunci, definisi penting, dan informasi fundamental
3. Buat {{numberOfCards}} flashcard berkualitas tinggi yang mencakup materi utama
4. Distribusikan flashcard secara merata di seluruh bagian dokumen
5. Setiap flashcard harus memiliki pertanyaan yang jelas dan jawaban yang komprehensif
6. Prioritaskan informasi yang paling relevan untuk pembelajaran mahasiswa

FORMAT OUTPUT (JSON):
{
  "flashcards": [
    {
      "front": "Pertanyaan atau konsep yang ingin dipelajari",
      "back": "Jawaban lengkap berdasarkan dokumen dengan penjelasan yang jelas"
    }
  ]
}

KRITERIA KUALITAS:
- Flashcard harus mencerminkan hierarki informasi dalam dokumen
- Fokus pada konsep yang dijelaskan secara mendetail dalam dokumen
- Pertanyaan harus menguji pemahaman, bukan hanya mengulang teks
- Jawaban harus menggunakan terminologi yang konsisten dengan dokumen
- Sertakan konteks dari dokumen dalam jawaban
- Variasikan jenis pertanyaan (definisi, mekanisme, aplikasi, perbandingan)

TIPS MEMBUAT FLASHCARD DARI PDF:
- Prioritaskan heading dan subheading sebagai topik utama
- Gunakan informasi dari diagram, tabel, atau gambar jika ada
- Perhatikan kata-kata yang ditebalkan atau digarisbawahi
- Buat flashcard dari:
  * Definisi dan terminologi medis
  * Klasifikasi dan kategori
  * Mekanisme fisiologis atau patologis
  * Tanda dan gejala klinis
  * Prosedur diagnostik atau terapeutik
  * Hubungan sebab-akibat

Output HANYA JSON yang valid, tanpa markdown atau teks tambahan.`
      },
      {
        key: 'flashcard_feature_title',
        value: 'Flashcard Pintar'
      },
      {
        key: 'flashcard_feature_description',
        value: 'Flashcard interaktif untuk belajar materi kedokteran dengan metode spaced repetition'
      },
      {
        key: 'flashcard_generation_model',
        value: 'gemini-2.5-flash'
      },
      {
        key: 'flashcard_access_type',
        value: 'subscription'
      },
      {
        key: 'flashcard_credit_cost',
        value: '0'
      },
      {
        key: 'flashcard_is_active',
        value: 'true'
      }
    ]

    console.log('Seeding flashcard constants:')
    for (const prompt of prompts) {
      await prisma.$executeRaw`
        INSERT INTO constants (key, value, created_at, updated_at)
        VALUES (${prompt.key}, ${prompt.value}, NOW(), NOW())
        ON CONFLICT (key)
        DO UPDATE SET
          value = ${prompt.value},
          updated_at = NOW()
      `
      console.log(`✓ ${prompt.key}`)
    }

    console.log('\n✅ Flashcard prompts seeded successfully!')
  } catch (error) {
    console.error('Error seeding flashcard prompts:', error)
  } finally {
    await prisma.$disconnect()
  }
}

seedFlashcardPrompts()
