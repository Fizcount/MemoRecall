// src/utils/tourData.js
import React from "react";

/* ================= 1. HELPERS (PENGGANTI JSX) ================= */
const e = React.createElement;

// Fungsi pembuat Ikon SVG
const createIcon = (d) => {
  return e("svg", {
    className: "w-5 h-5",
    fill: "none",
    viewBox: "0 0 24 24",
    stroke: "currentColor"
  }, e("path", {
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth: 2,
    d: d
  }));
};

// Fungsi pembuat Judul Custom (Ikon di kiri agar tidak menabrak tombol Close)
const createTitle = (text, iconPath) => {
  return e("div", { className: "flex items-center gap-3 pr-6" }, 
    e("span", { className: "text-indigo-600 flex-shrink-0" }, createIcon(iconPath)),
    e("span", { className: "font-bold text-gray-900" }, text)
  );
};

/* ================= 2. DATA PATH ICON (SVG) ================= */
const Paths = {
  welcome: "M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  start: "M13 10V3L4 14h7v7l9-11h-7z",
  edit: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z",
  upload: "M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12",
  text: "M4 6h16M4 12h16M4 18h7",
  save: "M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4",
  learn: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
  setting: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z",
  ai: "M13 10V3L4 14h7v7l9-11h-7z",
  quiz: "M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  test: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  teach: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  fire: "M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z",
  chart: "M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z",
  manage: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10",
  search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
  sort: "M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12",
  plus: "M12 4v16m8-8H4",
  card: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
  toggle: "M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4", // Icon Switch/Exchange
};

/* ================= 3. KONFIGURASI GLOBAL ================= */
export const defaultTourOptions = {
  scrollOffset: 150,
  scrollToFirstStep: true,
  disableScrollParentFix: false,
  disableOverlayClose: true,
  spotlightClicks: false,
  styles: {
    options: {
      zIndex: 100000,
      primaryColor: "#4F46E5",
      textColor: "#1F2937",
      overlayColor: 'rgba(0, 0, 0, 0.85)',
    },
    tooltipContainer: { textAlign: "left" },
    buttonNext: {
      backgroundColor: "#4F46E5",
      borderRadius: "8px",
      fontWeight: "bold",
    },
  },
  locale: { last: "Selesai", next: "Lanjut", skip: "Lewati", back: "Kembali" },
};

/* ================= 4. STEPS DEFINITION ================= */

// --- HOME PAGE STEPS ---
export const homeSteps = [
  {
    target: "body",
    placement: "center",
    title: createTitle("Selamat Datang", Paths.welcome),
    content: "Selamat datang di platform manajemen pengetahuan pribadi Anda. Mari kita mulai dengan panduan singkat.",
    disableBeacon: true,
  },
  {
    target: "#add-note-btn",
    title: createTitle("Mulai Mencatat", Paths.start),
    content: "Klik tombol ini untuk membuka editor dan mulai membuat catatan baru atau mengunggah materi pelajaran.",
    placement: "top",
    disableBeacon: true,
    styles: { options: { zIndex: 10000 } },
  },
];

// --- ADD NOTE MODAL STEPS (Updated for Manual/Auto Feature) ---
export const modalSteps = [
  {
    target: "#modal-content",
    placement: "center",
    title: createTitle("Formulir Cerdas", Paths.edit),
    content: "Antarmuka ini dirancang untuk fleksibilitas. Anda dapat memilih antara otomatisasi AI penuh atau kontrol manual presisi.",
    disableBeacon: true,
  },
  // 🔥 STEP BARU: Menjelaskan Fitur Toggle
  {
    target: "#mode-switch-area", // Pastikan ID ini ada di AddNoteModal.jsx!
    title: createTitle("Mode Input", Paths.toggle),
    content: "Pilih 'Isi Otomatis (AI)' untuk membiarkan sistem menentukan judul dan kategori, atau matikan untuk mengisi metadata secara manual.",
  },
  {
    target: "#ai-features",
    title: createTitle("Ekstraksi Dokumen", Paths.upload),
    content: "Fitur OCR cerdas. Unggah file PDF Anda, dan sistem akan mengekstrak serta menganalisis konten teksnya secara otomatis.",
  },
  {
    target: "#input-content",
    title: createTitle("Komposisi Materi", Paths.text),
    content: "Ruang kerja utama Anda. Ketik catatan baru atau tempel (paste) materi referensi di sini untuk diproses.",
  },
  {
    target: "#btn-save",
    title: createTitle("Proses & Simpan", Paths.save),
    content: "Finalisasi catatan Anda. Dalam mode otomatis, AI akan segera menganalisis konten untuk menghasilkan metadata yang relevan.",
  },
];

// --- NOTE DETAIL STEPS ---
export const noteDetailSteps = [
  {
    target: "body",
    placement: "center",
    title: createTitle("Pusat Pembelajaran", Paths.learn),
    content: "Ini adalah dasbor detail catatan. Gunakan rangkaian alat AI yang tersedia untuk memperdalam pemahaman materi.",
    disableBeacon: true,
  },
  {
    target: "#header-actions",
    title: createTitle("Administrasi Catatan", Paths.setting),
    content: "Menu kontrol untuk menyunting konten, mengubah judul secara manual, atau menghapus catatan dari database.",
  },
  {
    target: "#btn-summary",
    title: createTitle("Ringkasan Eksekutif", Paths.ai),
    content: "Dapatkan intisari materi secara instan. AI akan menyusun ringkasan terstruktur untuk efisiensi waktu belajar Anda.",
  },
  {
    target: "#btn-quiz",
    title: createTitle("Evaluasi Mandiri", Paths.quiz),
    content: "Uji retensi pengetahuan. AI akan menghasilkan rangkaian kuis pilihan ganda yang relevan dengan konteks materi.",
  },
  {
    target: "#btn-test",
    title: createTitle("Analisis Pemahaman", Paths.test),
    content: "Lakukan tes esai mendalam untuk mengukur tingkat penguasaan konsep Anda secara komprehensif.",
  },
  {
    target: "#btn-teach",
    title: createTitle("Simulasi Feynman", Paths.teach),
    content: "Validasi pemahaman dengan metode mengajar. Jelaskan kembali materi kepada AI untuk mengidentifikasi celah pengetahuan.",
  },
  {
    target: "#btn-rapid",
    title: createTitle("Latihan Intensif", Paths.fire),
    content: "Sesi Rapid Fire: Latih refleks ingatan dan kecepatan berpikir Anda melalui tanya jawab berdurasi cepat.",
  },
  {
    target: "#progress-section",
    title: createTitle("Metrik Kinerja", Paths.chart),
    content: "Visualisasi data perkembangan belajar dan riwayat skor tes Anda untuk pemantauan progres yang akurat.",
  },
];

// --- NOTES PAGE STEPS ---
export const notesPageSteps = [
  {
    target: "body",
    placement: "center",
    title: createTitle("Manajemen Pengetahuan", Paths.manage),
    content: "Repositori utama seluruh materi Anda. Kelola, cari, dan organisir basis pengetahuan Anda dengan efisien di sini.",
    disableBeacon: true,
  },
  {
    target: "#notes-search",
    title: createTitle("Pencarian Global", Paths.search),
    content: "Temukan aset materi spesifik secara instan menggunakan kata kunci judul, konten, atau kategori.",
  },
  {
    target: "#notes-sort",
    title: createTitle("Sortir & Filter", Paths.sort),
    content: "Organisir tampilan daftar catatan berdasarkan kronologi pembuatan atau urutan alfabetis kategori.",
  },
  {
    target: "#notes-add-btn",
    title: createTitle("Entri Data Baru", Paths.plus),
    content: "Inisiasi pembuatan modul belajar baru, baik melalui penulisan manual maupun unggahan dokumen.",
  },
  {
    target: "#first-note-card",
    title: createTitle("Akses Materi", Paths.card),
    content: "Interaksi langsung: Pilih kartu untuk masuk ke mode studi mendalam, atau gunakan opsi hapus untuk manajemen data.",
  },
];
