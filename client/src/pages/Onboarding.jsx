// src/pages/Onboarding.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

/* ==============================================================
   BAGIAN 1: BIKIN ICON DULU (WAJIB DI ATAS BIAR GAK BLANK)
   ============================================================== */

const MagicIcon = () => (
  <svg
    className="w-20 h-20 text-indigo-600 drop-shadow-md"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
    />
  </svg>
);

const TimeIcon = () => (
  <svg
    className="w-20 h-20 text-purple-600 drop-shadow-md"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

const BrainIcon = () => (
  <svg
    className="w-20 h-20 text-pink-600 drop-shadow-md"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
    />
  </svg>
);

/* ==============================================================
   BAGIAN 2: DATA SLIDES (DIBUAT SETELAH ICON JADI)
   ============================================================== */

const slides = [
  {
    id: 1,
    title: "Catat Cerdas dengan AI",
    desc: "Tulis poin penting atau upload PDF. Biarkan AI merapikan dan membuat ringkasan otomatis.",
    icon: <MagicIcon />,
  },
  {
    id: 2,
    title: "Lawan Lupa Seketika",
    desc: "Algoritma Spaced Repetition akan mengatur jadwal review materi sebelum ingatanmu pudar.",
    icon: <TimeIcon />,
  },
  {
    id: 3,
    title: "Uji Pemahamanmu",
    desc: "Bukan sekadar hafal. Fitur Flashcard dan AI Quiz menguji seberapa dalam kamu mengerti.",
    icon: <BrainIcon />,
  },
];

/* ==============================================================
   BAGIAN 3: KOMPONEN UTAMA (DITARUH PALING BAWAH)
   ============================================================== */

export default function Onboarding() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [animating, setAnimating] = useState(false);
  const navigate = useNavigate();

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      setAnimating(true);
      setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
        setAnimating(false);
      }, 300);
    } else {
      finishOnboarding();
    }
  };

  const finishOnboarding = () => {
    localStorage.setItem("hasSeenOnboarding", "true");
    navigate("/login");
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-indigo-50 to-pink-50 overflow-hidden relative">
      {/* Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>

      {/* Glass Card Container */}
      <div className="relative z-10 w-full max-w-md p-6">
        <div className="bg-white/40 backdrop-blur-2xl border border-white/60 rounded-[2.5rem] shadow-2xl flex flex-col min-h-[600px] relative overflow-hidden">
          {/* Tombol Skip */}
          <div className="absolute top-6 right-6 z-20">
            {currentIndex < slides.length - 1 && (
              <button
                onClick={finishOnboarding}
                className="text-sm font-semibold text-gray-500 hover:text-indigo-600 transition"
              >
                Lewati
              </button>
            )}
          </div>

          {/* Area Konten */}
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center mt-8">
            {/* Animasi Transisi */}
            <div
              className={`transition-all duration-300 transform ${
                animating
                  ? "opacity-0 translate-y-4 scale-95"
                  : "opacity-100 translate-y-0 scale-100"
              }`}
            >
              {/* Icon */}
              <div className="mb-10 flex justify-center">
                <div className="p-6 bg-white/60 rounded-[2rem] shadow-lg border border-white/50">
                  {slides[currentIndex].icon}
                </div>
              </div>

              {/* Teks */}
              <h2 className="text-3xl font-extrabold text-gray-800 mb-4 leading-tight">
                {slides[currentIndex].title}
              </h2>
              <p className="text-gray-600 text-base leading-relaxed">
                {slides[currentIndex].desc}
              </p>
            </div>
          </div>

          {/* Footer (Dots & Button) */}
          <div className="p-8 pt-0 w-full">
            {/* Dots */}
            <div className="flex justify-center gap-2 mb-8">
              {slides.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all duration-500 ${
                    idx === currentIndex
                      ? "w-8 bg-indigo-600"
                      : "w-2 bg-gray-300"
                  }`}
                />
              ))}
            </div>

            {/* Button */}
            <button
              onClick={handleNext}
              className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-bold text-lg shadow-xl shadow-indigo-200 hover:bg-indigo-700 hover:shadow-indigo-300 active:scale-95 transition-all"
            >
              {currentIndex === slides.length - 1
                ? "Mulai Sekarang 🚀"
                : "Lanjut"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
