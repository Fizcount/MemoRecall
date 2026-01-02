// src/pages/Help.jsx
import { useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";

export default function Help() {
  return (
    <div className="pb-24 pt-4 animate-fade-in">
      {/* === HEADER SECTION === */}
      <div className="mb-8 px-2 text-center sm:text-left">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 flex items-center justify-center sm:justify-start gap-3">
          <Icon name="lifebuoy" className="w-8 h-8 text-indigo-600" />
          Pusat Bantuan
        </h1>
        <p className="text-gray-500 mt-2 text-sm sm:text-base">
          Panduan cepat dan jawaban untuk pertanyaanmu.
        </p>
      </div>

      <div className="space-y-8">
        {/* === 1. QUICK START GUIDE (ALUR BELAJAR) === */}
        <section>
          <h2 className="text-lg font-bold text-gray-800 mb-4 px-2 flex items-center gap-2">
            <Icon name="rocket" className="w-5 h-5 text-purple-600" />
            Cara Kerja MemoRecall
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StepCard
              number="1"
              title="Buat Catatan"
              desc="Tulis materi, copy-paste artikel, atau rangkum poin penting dari pelajaranmu."
              icon="fileText"
            />
            <StepCard
              number="2"
              title="AI Memproses"
              desc="AI otomatis membuat ringkasan singkat dan kuis untuk menguji pemahamanmu."
              icon="cpu"
            />
            <StepCard
              number="3"
              title="Spaced Review"
              desc="Sistem akan menjadwalkan ulang materi saat kamu mulai lupa. Ikuti jadwalnya!"
              icon="refresh"
            />
          </div>
        </section>

        {/* === 2. FAQ (ACCORDION) === */}
        {/* === 2. FAQ (ACCORDION) - SUDAH DIUPDATE === */}
        <section>
          <h2 className="text-lg font-bold text-gray-800 mb-4 px-2 flex items-center gap-2">
            <Icon name="messageCircle" className="w-5 h-5 text-indigo-600" />
            Pertanyaan Umum (FAQ)
          </h2>

          <div className="space-y-3">
            <FAQItem
              question="Apa itu Spaced Repetition?"
              answer="Metode belajar ilmiah di mana materi diulang dalam interval waktu tertentu (misal: 1 hari, 3 hari, 1 minggu). Ini terbukti mencegah otak melupakan informasi."
            />           
            <FAQItem
              question="Apa maksud kartu 'Waktunya Review' di Beranda?"
              answer="Itu adalah rekomendasi prioritas dari sistem. Materi yang muncul di sana adalah materi yang sudah hampir kamu lupakan dan harus segera diulang agar ingatanmu kembali kuat."
            />
            <FAQItem
              question="Bisakah saya mereview materi kapan saja?"
              answer="Tentu saja! Kamu bebas membuka dan mempelajari catatanmu kapan saja melalui menu 'Notes', meskipun belum masuk jadwal review."
            />
            <FAQItem
              question="Apakah AI Summary selalu akurat?"
              answer="AI kami sangat canggih, tapi tidak sempurna. Selalu cek kembali poin-poin penting. Kamu bisa mengedit catatan kapan saja jika ada yang kurang pas."
            />
            <FAQItem
              question="Bagaimana cara menghapus catatan?"
              answer="Buka detail catatan yang ingin dihapus, klik ikon 'Titik Tiga' (Menu) di pojok kanan atas, lalu pilih 'Hapus Catatan'."
            />
            <FAQItem
              question="Apakah aplikasi ini gratis?"
              answer="Ya! Saat ini MemoRecall dalam masa Beta dan gratis digunakan. Nikmati semua fitur premium tanpa biaya."
            />
          </div>
        </section>

        {/* === 3. CONTACT SUPPORT === */}
        <section>
          <div className="bg-indigo-600 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-indigo-200 relative overflow-hidden">
            {/* Dekorasi Background */}
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-32 h-32 bg-purple-500/30 rounded-full blur-2xl"></div>

            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
              <div>
                <h3 className="text-xl font-bold mb-2">Masih butuh bantuan?</h3>
                <p className="text-indigo-100 text-sm max-w-md">
                  Jika kamu menemukan bug atau punya saran fitur, jangan ragu
                  untuk menghubungi tim developer kami.
                </p>
              </div>
              <a
                href="mailto:support@memorecall.com?subject=Bantuan MemoRecall"
                className="bg-white text-indigo-600 hover:bg-indigo-50 px-6 py-3 rounded-xl font-bold text-sm shadow-md transition-transform transform hover:scale-105 flex items-center gap-2"
              >
                <Icon name="mail" className="w-4 h-4" />
                Hubungi Kami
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
    <div className="bg-white/60 backdrop-blur-xl border border-white/60 p-5 rounded-2xl shadow-sm relative overflow-hidden group hover:bg-white/80 transition-all duration-300">
      <div className="absolute -right-4 -top-4 text-9xl font-bold text-indigo-50/50 pointer-events-none group-hover:text-indigo-100/50 transition-colors select-none">
        {number}
      </div>
      
      <div className="relative z-10">
        <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-indigo-600 mb-3 border border-indigo-50">
          <Icon name={icon} className="w-5 h-5" />
        </div>
        <h3 className="font-bold text-gray-800 mb-1">{title}</h3>
        <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function FAQItem({ question, answer }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-xl overflow-hidden shadow-sm transition-all duration-200">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-left focus:outline-none bg-white/40 hover:bg-white/60"
      >
        <span className="font-semibold text-gray-800 text-sm sm:text-base pr-4">{question}</span>
        <span className={`transform transition-transform duration-300 text-gray-400 ${isOpen ? 'rotate-180' : ''}`}>
           <Icon name="chevronDown" className="w-5 h-5" />
        </span>
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 pt-0 text-sm text-gray-600 leading-relaxed border-t border-gray-100/50">
              <div className="pt-3">{answer}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Icon Library (Copy-Paste dari Settings agar konsisten)
function Icon({ name, className }) {
  const icons = {
    lifebuoy: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414" />, // Custom generic help icon for simplicity
    rocket: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />, // Using Zap icon for quick start
    fileText: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />,
    cpu: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />,
    refresh: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />,
    messageCircle: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />,
    chevronDown: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />,
    mail: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  };
  
  // Fallback icon fix for lifebuoy if not perfect SVG path
  if(name === 'lifebuoy') {
      return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;
  }

  return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">{icons[name]}</svg>;
}