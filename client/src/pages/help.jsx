// src/pages/Help.jsx
import { useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";

export default function Help() {
  return (
    <div className="pb-24 pt-4 animate-fade-in max-w-4xl mx-auto px-4 sm:px-6">
      {/* === HEADER SECTION === */}
      <div className="mb-10 text-center sm:text-left">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 flex items-center justify-center sm:justify-start gap-3">
          <Icon name="lifebuoy" className="w-8 h-8 text-indigo-600" />
          Pusat Bantuan
        </h1>
        <p className="text-gray-500 mt-2 text-sm sm:text-base">
          Panduan cepat menguasai fitur MemoRecall & jawaban pertanyaan umum.
        </p>
      </div>

      <div className="space-y-12">
        {/* === 1. QUICK START GUIDE (ALUR BELAJAR) === */}
        <section>
          <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Icon name="rocket" className="w-6 h-6 text-purple-600" />
            Mulai Belajar dalam 3 Langkah
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StepCard
              number="1"
              title="Buat Catatan"
              desc="Tulis materi, copy-paste artikel, atau rangkum poin penting. AI akan otomatis membuat ringkasan untukmu."
              icon="fileText"
            />
            <StepCard
              number="2"
              title="Pilih Metode"
              desc="Gunakan 'Rapid Fire' untuk melatih kecepatan, 'Teach AI' untuk pemahaman mendalam, atau 'Flashcard' untuk hafalan."
              icon="cpu"
            />
            <StepCard
              number="3"
              title="Refleksi & Ulangi"
              desc="Selesai belajar, lakukan refleksi diri. Sistem akan menjadwalkan ulang materi saat kamu mulai lupa."
              icon="refresh"
            />
          </div>
        </section>

        {/* === 2. FAQ (ACCORDION) === */}
        <section>
          <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Icon name="messageCircle" className="w-6 h-6 text-indigo-600" />
            Pertanyaan Umum (FAQ)
          </h2>

          <div className="space-y-4">
            <FAQItem
              question="Apa bedanya 'Rapid Fire' dan 'Tes Pemahaman'?"
              answer="Rapid Fire adalah kuis cepat 30 detik untuk melatih refleks ingatan (Benar/Salah & Pilihan Ganda). Sedangkan Tes Pemahaman adalah esai di mana kamu harus menjelaskan konsep dengan kata-katamu sendiri untuk dinilai oleh AI."
            />
            <FAQItem
              question="Bagaimana cara kerja 'Teach AI'?"
              answer="Ini menggunakan Teknik Feynman. Kamu berperan sebagai guru yang menjelaskan materi kepada AI. AI akan bertanya jika ada bagian yang kurang jelas, memastikan kamu benar-benar paham konsepnya."
            />
            <FAQItem
              question="Apa itu Spaced Repetition?"
              answer="Metode belajar ilmiah di mana materi diulang dalam interval waktu yang semakin lama (misal: 1 hari, 3 hari, 1 minggu). Ini terbukti mencegah otak melupakan informasi."
            />
            <FAQItem
              question="Apa maksud kartu 'Waktunya Review' di Beranda?"
              answer="Itu adalah rekomendasi prioritas dari sistem. Materi yang muncul di sana adalah materi yang sudah hampir kamu lupakan (berdasarkan kurva lupa) dan harus segera diulang."
            />
            <FAQItem
              question="Apakah saya bisa menghapus catatan?"
              answer="Ya. Buka detail catatan, klik tombol Edit/Menu di pojok kanan atas, lalu pilih ikon 'Tempat Sampah' untuk menghapus."
            />
            <FAQItem
              question="Apakah aplikasi ini gratis?"
              answer="Ya! Saat ini MemoRecall dalam masa Beta dan gratis digunakan. Nikmati semua fitur premium tanpa biaya."
            />
          </div>
        </section>

        {/* === 3. CONTACT SUPPORT === */}
        <section>
          <div className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-3xl p-8 text-white shadow-xl shadow-indigo-200 relative overflow-hidden">
            {/* Dekorasi Background */}
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-32 h-32 bg-purple-500/30 rounded-full blur-2xl"></div>

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
              <div>
                <h3 className="text-2xl font-bold mb-2">
                  Masih butuh bantuan?
                </h3>
                <p className="text-indigo-100 text-sm md:text-base max-w-lg leading-relaxed">
                  Jika kamu menemukan bug, error AI, atau punya ide fitur keren,
                  jangan ragu untuk menghubungi kami.
                </p>
              </div>
              <a
                href="mailto:faizramadhan4444@gmail.com?subject=Bantuan MemoRecall"
                className="bg-white text-indigo-700 hover:bg-indigo-50 px-8 py-4 rounded-xl font-bold text-sm shadow-lg transition-transform transform hover:scale-105 flex items-center gap-2 whitespace-nowrap"
              >
                <Icon name="mail" className="w-5 h-5" />
                Hubungi Developer
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

// === COMPONENT HELPERS ===

function StepCard({ number, title, desc, icon }) {
  return (
    <div className="bg-white/60 backdrop-blur-xl border border-white/60 p-6 rounded-2xl shadow-sm relative overflow-hidden group hover:bg-white/80 transition-all duration-300 hover:shadow-md hover:-translate-y-1">
      <div className="absolute -right-4 -top-4 text-9xl font-extrabold text-indigo-50/50 pointer-events-none group-hover:text-indigo-100/50 transition-colors select-none">
        {number}
      </div>

      <div className="relative z-10">
        <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-indigo-600 mb-4 border border-indigo-50 group-hover:scale-110 transition-transform">
          <Icon name={icon} className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-gray-800 mb-2">{title}</h3>
        <p className="text-sm text-gray-600 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function FAQItem({ question, answer }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-5 text-left focus:outline-none bg-white/40 hover:bg-white/70 transition-colors"
      >
        <span className="font-semibold text-gray-800 text-sm sm:text-base pr-4">
          {question}
        </span>
        <span
          className={`transform transition-transform duration-300 text-gray-400 ${
            isOpen ? "rotate-180 text-indigo-600" : ""
          }`}
        >
          <Icon name="chevronDown" className="w-5 h-5" />
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <Motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="p-5 pt-0 text-sm text-gray-600 leading-relaxed border-t border-gray-100/50">
              <div className="pt-3">{answer}</div>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Icon Library
function Icon({ name, className }) {
  const icons = {
    lifebuoy: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"
      />
    ),
    rocket: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 10V3L4 14h7v7l9-11h-7z"
      />
    ),
    fileText: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    ),
    cpu: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"
      />
    ),
    refresh: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
      />
    ),
    messageCircle: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
      />
    ),
    chevronDown: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 9l-7 7-7-7"
      />
    ),
    mail: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    ),
  };

  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      {icons[name]}
    </svg>
  );
}
