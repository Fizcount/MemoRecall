# MemoRecall

*Connecting thoughts, flowing memory.*

MemoRecall adalah aplikasi pembelajaran berbasis catatan yang membantu pengguna mengolah materi, berlatih mengingat, dan menjadwalkan pengulangan. Aplikasi menggunakan AI untuk membantu menghasilkan materi latihan serta pendekatan spaced repetition untuk menentukan jadwal review.

## Fitur

- Autentikasi pengguna dengan Firebase Authentication.
- Pengelolaan, pencarian, dan pengurutan catatan.
- Flashcard dan latihan pemahaman berdasarkan materi catatan.
- Rapid Fire untuk latihan cepat berdurasi 30 detik.
- Teach AI dan refleksi pembelajaran.
- Pengingat review dan visualisasi kurva lupa.
- Panduan penggunaan melalui onboarding.

## Teknologi

- React 19 dan Vite
- React Router
- Firebase Authentication dan Cloud Firestore
- OpenRouter dengan fallback Gemini untuk fitur AI
- Chart.js, Recharts, dan Framer Motion
- Tailwind CSS

## Struktur proyek

```text
client/
  public/           # Aset publik dan suara
  src/
    components/     # Komponen antarmuka dan modal
    context/        # Konteks autentikasi
    data/           # Data onboarding
    pages/          # Halaman aplikasi
    services/       # Integrasi AI, Firebase, dan review
    utils/          # Utilitas pendukung
server/
  package.json
  server.js
```

## Menjalankan aplikasi

Prasyarat: Node.js dan npm.

```bash
cd client
npm install
npm run dev
```

Buka alamat lokal yang ditampilkan Vite di terminal.

### Konfigurasi

Konfigurasi Firebase berada di `client/src/services/firebaseConfig.js`. Sesuaikan dengan proyek Firebase yang digunakan dan aktifkan layanan Authentication serta Firestore.

Untuk integrasi AI, konfigurasi variabel berikut sesuai kebutuhan pada lingkungan pengembangan:

- `VITE_OPENROUTER_KEY`: kunci OpenRouter.
- `VITE_GEMINI_KEY`: kunci Gemini untuk fallback.

Jangan commit kunci API atau file `.env` berisi kredensial. Variabel berawalan `VITE_` dapat terekspos dalam bundle browser; untuk produksi, simpan kredensial rahasia di backend dan gunakan endpoint server yang sesuai.

## Perintah client

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan development server |
| `npm run build` | Membuat build produksi |
| `npm run preview` | Meninjau build produksi |
| `npm run lint` | Menjalankan pemeriksaan ESLint |

## Alur penggunaan

1. Masuk ke aplikasi.
2. Buat dan simpan catatan materi.
3. Gunakan fitur latihan atau AI untuk mengolah materi.
4. Selesaikan latihan dan catat hasil review.
5. Lakukan pengulangan sesuai jadwal yang dihitung aplikasi.

## Arsitektur layanan AI

Integrasi AI pada client dipisahkan menjadi dua bagian agar konfigurasi model tidak bercampur dengan alur pemanggilan API:

- `client/src/services/aiConfig.js`: menyimpan provider aktif, urutan prioritas model OpenRouter, dan pemetaan tipe tugas ke model utama.
- `client/src/services/aiService.js`: menyediakan fungsi `generateAI` dan `generateRapidFireQuestions`, menjalankan pemanggilan provider, fallback, serta pemrosesan respons.

### Urutan provider dan fallback

1. Permintaan AI menggunakan model utama yang ditentukan oleh `MODELS` di `aiConfig.js`.
2. Jika model utama gagal atau mengembalikan respons kosong, layanan mencoba model lain sesuai urutan `MODEL_PRIORITY`.
3. Jika seluruh model OpenRouter gagal dan `VITE_GEMINI_KEY` tersedia, layanan mencoba Gemini 2.5 Flash sebagai fallback terakhir.
4. Jika semua jalur gagal, layanan mengembalikan error agar pemanggil dapat menangani kegagalan tersebut.

Reasoning dinonaktifkan untuk model ERNIE 5.5 dan Ling 3.2 Flash melalui parameter request agar keluaran untuk kebutuhan terstruktur lebih ringkas.

### Penanganan respons

- Prompt kosong dan tipe tugas yang tidak terdaftar ditolak sebelum request dikirim.
- Respons kosong dianggap sebagai kegagalan sehingga model fallback berikutnya dapat dicoba.
- Error HTTP dan rate limit dicatat untuk membantu penelusuran masalah.
- Parser Rapid Fire membersihkan blok `<think>` dan code fence, memeriksa JSON, serta hanya menerima hasil berbentuk array.

### Konfigurasi environment

- `VITE_OPENROUTER_KEY`: wajib untuk provider OpenRouter.
- `VITE_GEMINI_KEY`: opsional, digunakan untuk fallback Gemini.

Jangan menaruh nilai API key di source code atau commit file environment. Karena variabel `VITE_` dimasukkan ke bundle client, penggunaan untuk produksi sebaiknya dipindahkan ke backend agar kredensial tidak terekspos.

## Mekanisme review

Layanan review menyimpan riwayat hasil latihan, skor, interval, repetitions, dan jadwal review berikutnya di Firestore. Perhitungan kurva lupa tersedia di `client/src/services/forgettingMath.js`.

## Catatan pengembangan

Folder `server` tersedia dalam struktur repository, tetapi implementasi `server.js` saat dokumentasi ini ditulis masih kosong. Integrasi AI yang terdokumentasi di atas berada di sisi client.

Dokumentasi ini disusun berdasarkan struktur dan kode yang tersedia pada repository, bukan riwayat pengembangan yang belum diverifikasi.
