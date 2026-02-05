// src/pages/Onboarding.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

/* ================= ICONS DENGAN BACKGROUND GLOW & RESPONSIF ================= */

const IconWrapper = ({ children, color }) => (
  <div
    className={`relative p-5 sm:p-6 rounded-[2rem] shadow-2xl ${color} bg-opacity-10 border border-white/20`}
  >
    {/* Efek Glow di belakang icon */}
    <div
      className={`absolute inset-0 rounded-[2rem] blur-xl opacity-40 ${color}`}
    ></div>
    <div className="relative z-10">{children}</div>
  </div>
);

const MagicIcon = () => (
  <IconWrapper color="bg-indigo-500">
    <svg
      className="w-12 h-12 sm:w-16 sm:h-16 text-white drop-shadow-md"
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
  </IconWrapper>
);

const TimeIcon = () => (
  <IconWrapper color="bg-purple-500">
    <svg
      className="w-12 h-12 sm:w-16 sm:h-16 text-white drop-shadow-md"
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
  </IconWrapper>
);

const ActionIcon = () => (
  <IconWrapper color="bg-pink-500">
    <svg
      className="w-12 h-12 sm:w-16 sm:h-16 text-white drop-shadow-md"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
      />
    </svg>
  </IconWrapper>
);

/* ================= NEW ICONS (TAMBAHAN SLIDE) ================= */

const FlashcardIcon = () => (
  <IconWrapper color="bg-orange-500">
    <svg
      className="w-12 h-12 sm:w-16 sm:h-16 text-white drop-shadow-md"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
      />
    </svg>
  </IconWrapper>
);

const TeachIcon = () => (
  <IconWrapper color="bg-teal-500">
    <svg
      className="w-12 h-12 sm:w-16 sm:h-16 text-white drop-shadow-md"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
      />
    </svg>
  </IconWrapper>
);

/* ================= DATA SLIDES (DIUBAH JADI 5 SLIDE) ================= */

const slides = [
  {
    id: 1,
    title: "AI Summary Otomatis",
    desc: "Paste materi panjang, biarkan AI merapikan dan meringkasnya jadi poin penting dalam detik. Hemat waktu bacamu hingga 80%.",
    icon: <MagicIcon />,
    color: "from-indigo-500 to-blue-500",
  },
  {
    id: 2,
    title: "Flashcard Instan",
    desc: "Dari catatanmu, AI bisa bantu membuat flashcard otomatis. Tinggal geser-geser buat latihan recall kapan saja.",
    icon: <FlashcardIcon />,
    color: "from-orange-500 to-yellow-500",
  },
  {
    id: 3,
    title: "Teach AI (Feynman)",
    desc: "Uji pemahamanmu dengan mengajar AI. Kalau kamu bisa menjelaskannya dengan simpel, berarti kamu benar-benar paham.",
    icon: <TeachIcon />,
    color: "from-teal-500 to-emerald-500",
  },
  {
    id: 4,
    title: "Jadwal Review Cerdas",
    desc: "MemoRecall akan mengingatkanmu kapan harus belajar ulang tepat sebelum ingatanmu pudar, berdasarkan forgetting curve.",
    icon: <TimeIcon />,
    color: "from-purple-500 to-pink-500",
  },
  {
    id: 5,
    title: "Langsung Praktek!",
    desc: "Sekarang waktunya mulai. Buat catatan pertamamu, dan MemoRecall akan memandu kamu lewat tour fitur utama.",
    icon: <ActionIcon />,
    color: "from-pink-500 to-orange-500",
    isAction: true,
  },
];

/* ================= UTILS: ANIMATION VARIANTS ================= */

const slideVariants = {
  hidden: { opacity: 0, x: 50, scale: 0.9 },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { duration: 0.5, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    x: -50,
    scale: 0.9,
    transition: { duration: 0.3 },
  },
};

/* ================= MAIN COMPONENT ================= */

export default function Onboarding() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const navigate = useNavigate();

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      finishOnboarding();
    }
  };

  const finishOnboarding = () => {
    // 1. Simpan tanda sudah lihat onboarding (agar tidak balik ke sini lagi)
    localStorage.setItem("hasSeenOnboarding", "true");

    // 2. 🔥 PENTING: Simpan tanda untuk memicu Tour/Joyride di Home
    localStorage.setItem("startTour", "true");

    // 3. 🔥 PENTING: RESET tanda tour modal
    // Ini yang bikin tour di "AddNoteModal" muncul lagi seolah user baru
    localStorage.removeItem("hasSeenModalTour");

    localStorage.removeItem("hasSeenNoteDetailTour");
    localStorage.removeItem("hasSeenNotesTour");

    // 4. Redirect ke Login
    navigate("/login", { replace: true });
  };

  const isLastSlide = currentIndex === slides.length - 1;

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F3F4F6] relative overflow-hidden font-sans p-4 sm:p-0">
      {/* 1. TEXTURE NOISE OVERLAY */}
      <div
        className="fixed inset-0 opacity-[0.03] pointer-events-none z-0 mix-blend-multiply"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      ></div>

      {/* 2. BACKGROUND BLOBS (ANIMATED) */}
      <motion.div
        animate={{ x: [0, 100, 0], y: [0, -50, 0], scale: [1, 1.2, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        className="absolute top-[-10%] left-[-10%] w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-purple-300 rounded-full mix-blend-multiply filter blur-[80px] sm:blur-[100px] opacity-40"
      />
      <motion.div
        animate={{ x: [0, -100, 0], y: [0, 50, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-[-10%] right-[-10%] w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-indigo-300 rounded-full mix-blend-multiply filter blur-[80px] sm:blur-[100px] opacity-40"
      />

      {/* 3. GLASS CARD */}
      <div className="relative z-10 w-full max-w-sm sm:max-w-md">
        <div className="bg-white/60 backdrop-blur-2xl border border-white/80 rounded-[2.5rem] sm:rounded-[3rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] flex flex-col min-h-[550px] sm:min-h-[650px] relative overflow-hidden">
          {/* Skip Button */}
          <div className="absolute top-6 right-6 sm:top-8 sm:right-8 z-30">
            {!isLastSlide && (
              <button
                onClick={finishOnboarding}
                className="text-sm font-bold text-slate-400 hover:text-slate-800 transition-colors px-2 py-1"
              >
                Lewati
              </button>
            )}
          </div>

          {/* Content Area */}
          <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 text-center mt-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                variants={slideVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="flex flex-col items-center w-full"
              >
                {/* Icon dengan Floating Animation */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="mb-10 sm:mb-12"
                >
                  {slides[currentIndex].icon}
                </motion.div>

                {/* Title */}
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3 sm:mb-4 leading-tight">
                  {slides[currentIndex].title}
                </h2>

                {/* Desc */}
                <p className="text-slate-500 text-base sm:text-lg leading-relaxed px-2">
                  {slides[currentIndex].desc}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer Area */}
          <div className="p-6 sm:p-8 pt-0 w-full">
            {/* Progress Bar */}
            <div className="flex justify-center gap-2 mb-6 sm:mb-8">
              {slides.map((_, idx) => (
                <motion.div
                  key={idx}
                  animate={{
                    width: idx === currentIndex ? 32 : 8,
                    backgroundColor:
                      idx === currentIndex ? "#4F46E5" : "#E2E8F0",
                  }}
                  className="h-2 rounded-full"
                />
              ))}
            </div>

            {/* Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleNext}
              className={`
                w-full py-3.5 sm:py-4 rounded-2xl font-bold text-base sm:text-lg shadow-xl text-white flex items-center justify-center gap-3 relative overflow-hidden
                bg-gradient-to-r ${slides[currentIndex].color}
              `}
            >
              {isLastSlide && (
                <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
              )}

              <span>{isLastSlide ? "Buat Catatan Pertama" : "Lanjut"}</span>

              {isLastSlide ? (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              )}
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
