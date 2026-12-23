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

## Mekanisme review

Layanan review menyimpan riwayat hasil latihan, skor, interval, repetitions, dan jadwal review berikutnya di Firestore. Perhitungan kurva lupa tersedia di `client/src/services/forgettingMath.js`.

## Catatan pengembangan

Folder `server` tersedia dalam struktur repository, tetapi implementasi `server.js` saat dokumentasi ini ditulis masih kosong. Integrasi AI yang terdokumentasi di atas berada di sisi client.

Dokumentasi ini disusun berdasarkan struktur dan kode yang tersedia pada repository, bukan riwayat pengembangan yang belum diverifikasi.
