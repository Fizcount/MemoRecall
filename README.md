# MemoRecall

MemoRecall adalah aplikasi pembelajaran berbantuan AI untuk membantu pengguna mengolah materi menjadi ringkasan dan latihan belajar.

## AI Service

Layanan AI aplikasi berada di `client/src/services/aiService.js`. Fungsi `generateAI()` menangani permintaan berdasarkan tipe tugas: `summary`, `quiz`, `classify`, dan `test`.

### Provider dan urutan model

Provider utama yang digunakan adalah OpenRouter. Jika model utama gagal atau memberikan respons kosong, layanan mencoba model berikutnya secara berurutan:

1. `baidu/ernie-5.5-flash-preview:free`
2. `inclusionai/ling-3.2-flash:free`
3. `google/gemma-4-26b-a4b-it:free`
4. `openrouter/free`

Jika seluruh model OpenRouter gagal dan API key tersedia, layanan mencoba Gemini 2.5 Flash sebagai fallback terakhir.

### Environment variable

- `VITE_OPENROUTER_KEY`: API key untuk OpenRouter.
- `VITE_GEMINI_KEY`: API key Gemini untuk fallback.

### Penanganan respons

- Respons OpenRouter yang bukan teks diperlakukan sebagai respons kosong agar mekanisme fallback dapat berjalan.
- Error HTTP ditangani agar model berikutnya dapat dicoba.
- Fungsi `generateRapidFireQuestions()` menggunakan `parseAIJson()` untuk mengubah keluaran AI menjadi array soal. Jika parsing gagal, fungsi mengembalikan array kosong.

> **Catatan keamanan:** Variabel dengan prefix `VITE_` dapat terekspos pada bundle frontend. Untuk penggunaan produksi, penyimpanan API key sebaiknya dipindahkan ke backend.
