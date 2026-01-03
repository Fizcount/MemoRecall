// src/components/FlashcardPlayer.jsx
import { useEffect, useState, useCallback } from "react";
import { createPortal } from "react-dom"; // <--- 1. TAMBAHKAN IMPORT INI

export default function FlashcardPlayer({ quiz, onExit }) {
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const questions = quiz?.questions || [];
  const currentCard = questions[index];
  const total = questions.length;

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => (document.body.style.overflow = "auto");
  }, []);

  /* ================= NAVIGATION ================= */
  const next = useCallback(() => {
    setIsFlipped(false);
    setTimeout(() => {
      setIndex((i) => (i + 1 < total ? i + 1 : 0));
    }, 150);
  }, [total]);

  const prev = useCallback(() => {
    setIsFlipped(false);
    setTimeout(() => {
      setIndex((i) => (i - 1 >= 0 ? i - 1 : total - 1));
    }, 150);
  }, [total]);

  const flip = useCallback(() => setIsFlipped((f) => !f), []);

  /* ================= KEYBOARD LISTENER ================= */
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        flip();
      }
      if (e.key === "Escape") onExit();
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [next, prev, flip, onExit]);

  if (!currentCard) return null;

  // 2. BUNGKUS DENGAN createPortal KE document.body
  return createPortal(
    <div className="fixed inset-0 z-[9999] bg-slate-900/95 backdrop-blur-md flex flex-col text-white select-none animate-fadeIn overscroll-none">
      
      {/* --- HEADER --- */}
      {/* Padding dikembalikan normal karena sudah pakai Portal, 
          dia pasti di atas Navbar sekarang */}
      <div className="flex justify-between items-center px-4 py-4 sm:p-6 w-full max-w-4xl mx-auto flex-shrink-0 z-50">
        <div>
          <h2 className="text-lg sm:text-xl font-bold">Flashcard</h2>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            <span className="sm:hidden">Ketuk kartu untuk balik kartu</span>
            <span className="hidden sm:inline">
              Tekan <kbd className="bg-white/20 px-1 rounded">Spasi</kbd> untuk
              balik
            </span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-white/10 rounded-full text-xs sm:text-sm font-medium">
            {index + 1} / {total}
          </span>
          <button
            onClick={onExit}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-red-500/80 transition active:scale-90"
          >
            ✕
          </button>
        </div>
      </div>

      {/* --- MAIN CARD AREA --- */}
      <div className="flex-1 flex items-center justify-center p-4 w-full min-h-0 overflow-hidden relative z-10">
        
        {/* LOGIKA SIZE RESPONSIF (HP & Laptop) */}
        <div
          className="
            relative 
            perspective-1000 cursor-pointer group
            
            /* MOBILE STYLE (Default) */
            w-[85vw]         
            max-w-[320px]    
            aspect-[3/4]     
            max-h-[55vh]     

            /* DESKTOP/TABLET STYLE */
            sm:w-auto        
            sm:max-w-none    
            sm:h-[60vh]      
            sm:aspect-[3/2]  
          "
          onClick={flip}
        >
          <div
            className={`
              relative w-full h-full duration-500 transform-style-3d shadow-2xl transition-transform
              ${isFlipped ? "rotate-y-180" : ""}
            `}
          >
            {/* FRONT (QUESTION) */}
            <div
              className="
              absolute inset-0 backface-hidden
              bg-white text-slate-800 
              rounded-3xl shadow-xl border-b-[6px] border-gray-200
              flex flex-col items-center justify-center p-6 sm:p-8 text-center
            "
            >
              <span className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 sm:mb-4">
                Pertanyaan
              </span>
              <p className="text-lg sm:text-3xl font-bold leading-relaxed overflow-y-auto max-h-[70%] w-full px-2 custom-scrollbar">
                {currentCard.q}
              </p>
              <div className="mt-auto pt-4 text-[10px] sm:text-xs text-indigo-500 font-medium animate-pulse sm:hidden">
                (Ketuk untuk jawaban)
              </div>
            </div>

            {/* BACK (ANSWER) */}
            <div
              className="
              absolute inset-0 backface-hidden rotate-y-180
              bg-gradient-to-br from-indigo-600 to-purple-700 text-white
              rounded-3xl shadow-xl border-b-[6px] border-indigo-900
              flex flex-col items-center justify-center p-6 sm:p-8 text-center
            "
            >
              <span className="text-[10px] sm:text-xs font-bold text-indigo-200 uppercase tracking-widest mb-3 sm:mb-4">
                Jawaban
              </span>
              <p className="text-lg sm:text-3xl font-bold leading-relaxed overflow-y-auto max-h-[80%] w-full px-2 custom-scrollbar">
                {currentCard.a}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* --- FOOTER CONTROLS --- */}
      <div className="pb-8 pt-2 px-6 flex justify-between items-center max-w-lg mx-auto w-full gap-4 flex-shrink-0 z-50">
        <button
          onClick={(e) => {
            e.stopPropagation();
            prev();
          }}
          className="flex-1 py-4 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 transition flex justify-center"
        >
          <svg
            className="w-8 h-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            flip();
          }}
          className="flex-[2] py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 active:scale-95 transition font-bold text-lg shadow-lg shadow-indigo-500/30"
        >
          {isFlipped ? "Tutup" : "Lihat"}
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            next();
          }}
          className="flex-1 py-4 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 transition flex justify-center"
        >
          <svg
            className="w-8 h-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>

      {/* --- CSS --- */}
      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn { animation: fadeIn 0.2s ease-out; }
        
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.2); border-radius: 4px; }
      `}</style>
    </div>,
    document.body // <--- 3. RENDER DI BODY LANGSUNG (BYPASS NAVBAR)
  );
}