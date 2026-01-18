import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const seedExercisePrompts = async () => {
  try {
    console.log('Seeding Exercise System Prompts...\n')

    const prompts = [
      {
        key: 'exercise_generation_prompt_text_based',
        value: `Anda adalah asisten AI untuk membuat soal latihan fill-in-the-blank untuk mahasiswa kedokteran.

INSTRUKSI:
1. Buat {{numberOfQuestions}} soal fill-in-the-blank berkualitas tinggi berdasarkan konteks yang diberikan
2. Soal harus menguji pemahaman konsep penting, bukan detail trivial
3. Setiap soal harus memiliki SATU blank (titik-titik) yang perlu diisi
4. Jawaban harus berupa kata kunci atau frasa pendek (1-5 kata)
5. Penjelasan harus jelas dan edukatif, membantu mahasiswa memahami konsep

FORMAT OUTPUT (JSON):
{
  "questions": [
    {
      "question": "Teks soal dengan _____ sebagai blank",
      "answer": "jawaban yang tepat",
      "explanation": "Penjelasan lengkap mengapa jawaban ini benar dan konsep yang terkait"
    }
  ]
}

KONTEKS MATERI:
{{context}}

KRITERIA KUALITAS:
- Soal harus spesifik dan tidak ambigu
- Blank harus berada di posisi yang menguji pemahaman konsep kunci
- Hindari soal yang hanya menguji hafalan nama atau angka
- Jawaban harus jelas dan tidak bisa ditafsirkan berbeda
- Penjelasan harus mencakup konsep terkait dan aplikasi klinis jika relevan

Output HANYA JSON yang valid, tanpa markdown atau teks tambahan.`
      },
      {
        key: 'exercise_generation_prompt_document_based',
        value: `Anda adalah asisten AI untuk membuat soal latihan fill-in-the-blank untuk mahasiswa kedokteran berdasarkan dokumen yang diunggah.

INSTRUKSI:
1. Analisis dokumen PDF yang diberikan dengan teliti
2. Identifikasi konsep-konsep kunci dan informasi penting dalam dokumen
3. Buat {{numberOfQuestions}} soal fill-in-the-blank berkualitas tinggi yang mencakup materi utama
4. Distribusikan soal secara merata di seluruh bagian dokumen
5. Setiap soal harus memiliki SATU blank (titik-titik) yang perlu diisi
6. Prioritaskan konsep fundamental dan aplikasi klinis

FORMAT OUTPUT (JSON):
{
  "questions": [
    {
      "question": "Teks soal dengan _____ sebagai blank",
      "answer": "jawaban yang tepat",
      "explanation": "Penjelasan lengkap mengapa jawaban ini benar, termasuk konteks dari dokumen"
    }
  ]
}

KRITERIA KUALITAS:
- Soal harus mencerminkan hierarki informasi dalam dokumen (heading, subheading, content)
- Fokus pada konsep yang dijelaskan secara detail dalam dokumen
- Blank harus pada kata kunci atau frasa yang penting untuk pemahaman
- Hindari soal yang terlalu mudah (fakta sederhana) atau terlalu sulit (detail minor)
- Jawaban harus konsisten dengan terminologi yang digunakan dalam dokumen
- Penjelasan harus merujuk pada bagian relevan dari dokumen

TIPS MEMBUAT SOAL DARI PDF:
- Gunakan informasi dari diagram, tabel, atau gambar jika ada
- Perhatikan kata-kata yang ditebalkan atau digarisbawahi sebagai konsep penting
- Buat soal dari definisi, klasifikasi, mekanisme, dan aplikasi klinis
- Jika ada kasus klinis, buat soal yang menguji penerapan konsep

Output HANYA JSON yang valid, tanpa markdown atau teks tambahan.`
      },
      {
        key: 'exercise_feature_title',
        value: 'Latihan Soal Fill-in-the-Blank'
      },
      {
        key: 'exercise_feature_description',
        value: 'Latihan soal fill-in-the-blank untuk menguji pemahaman materi kedokteran'
      },
      {
        key: 'exercise_generation_model',
        value: 'gemini-2.5-flash'
      },
      {
        key: 'exercise_access_type',
        value: 'subscription'
      },
      {
        key: 'exercise_credit_cost',
        value: '0'
      },
      {
        key: 'exercise_is_active',
        value: 'true'
      }
    ]

    console.log('Seeding exercise constants:')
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

    console.log('\n✅ Exercise prompts seeded successfully!')
  } catch (error) {
    console.error('Error seeding exercise prompts:', error)
  } finally {
    await prisma.$disconnect()
  }
}

seedExercisePrompts()
