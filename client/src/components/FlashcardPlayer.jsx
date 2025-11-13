// src/components/FlashcardPlayer.jsx
import { useEffect, useState, useCallback } from "react";

export default function FlashcardPlayer({ quiz, onExit }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const currentCard = quiz?.questions?.[index] ?? null;

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => (document.body.style.overflow = "auto");
  }, []);

  const next = () => {
    setFlipped(false);
    setIndex((i) => (i + 1 < quiz.questions.length ? i + 1 : 0));
  };

  const prev = () => {
    setFlipped(false);
    setIndex((i) => (i - 1 >= 0 ? i - 1 : quiz.questions.length - 1));
  };

  const flip = () => setFlipped((f) => !f);

  const handleKey = useCallback(
    (e) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === " ") flip();
      if (e.key === "Escape") onExit();
    },
    [next, prev, flip, onExit]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleKey]);

  if (!currentCard)
    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center text-white text-xl">
        Tidak ada pertanyaan.
      </div>
    );

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex flex-col text-white select-none">
      <div className="flex justify-between items-center p-4 text-lg">
        <span>Flashcard Mode</span>
        <button onClick={onExit} className="text-white text-xl">
          ✕
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <div
          className="relative w-[90%] max-w-xl h-64 perspective"
          onClick={flip}
        >
          <div
            className={`relative w-full h-full duration-500 transform-style-preserve-3d cursor-pointer ${
              flipped ? "rotate-y-180" : ""
            }`}
          >
            {/* Front */}
            <div className="absolute w-full h-full backface-hidden bg-white text-black rounded-xl shadow-xl flex items-center justify-center p-6 text-center text-lg">
              {currentCard.q}
            </div>

            {/* Back */}
            <div className="absolute w-full h-full backface-hidden bg-indigo-600 text-white rounded-xl shadow-xl flex items-center justify-center p-6 text-center text-lg rotate-y-180">
              {currentCard.a}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-center items-center gap-10 pb-6 text-lg">
        <button onClick={prev} className="px-4 py-2 bg-white/20 rounded-lg">
          ← Prev
        </button>
        <button onClick={flip} className="px-4 py-2 bg-white/20 rounded-lg">
          Flip
        </button>
        <button onClick={next} className="px-4 py-2 bg-white/20 rounded-lg">
          Next →
        </button>
      </div>
    </div>
  );
}
