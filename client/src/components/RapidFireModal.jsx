// src/components/RapidFireModal.jsx
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { generateAI } from "../services/aiService";
import { aiQueue } from "../utils/aiQueue";

export default function RapidFireModal({ open, onClose, noteText, onFinish }) {
  const [gameState, setGameState] = useState("intro");
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [stats, setStats] = useState({ correct: 0, wrong: 0, answers: [] });
  const [showReview, setShowReview] = useState(false);

  const TOTAL_TIME = 30;
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const timerRef = useRef(null);

  useEffect(() => {
    if (open) {
      setGameState("intro");
      setStats({ correct: 0, wrong: 0, answers: [] });
      setTimeLeft(TOTAL_TIME);
      setCurrentIndex(0);
      setShowReview(false);
      document.body.style.overflow = "hidden";
    } else {
      stopTimer();
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [open]);

  if (!open) return null;

  // --- LOGIC GAME ---
  const startGame = async () => {
    setGameState("loading");
    try {
      const prompt = `
        BERTINDAK SEBAGAI: Generator Soal Cepat.
        MATERI: "${noteText.slice(0, 3000)}"
        TUGAS: Buat 12 soal singkat (True/False & Pilihan Ganda).
        OUTPUT JSON ARRAY MURNI:
        [{"type": "tf", "q": "Pertanyaan...", "a": true}, {"type": "mc", "q": "Pertanyaan...", "options": ["A","B","C"], "correctOption": "A"}]
      `;
      const raw = await aiQueue.enqueue(() =>
        generateAI({ type: "test", prompt })
      );
      const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
      setQuestions(parsed);
      setGameState("playing");
      startTimer();
    } catch (e) {
      console.error(e);
      setGameState("intro");
    }
  };

  const startTimer = () => {
    setTimeLeft(TOTAL_TIME);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleAnswer = (userAnswer) => {
    const currentQ = questions[currentIndex];
    let isCorrect =
      currentQ.type === "tf"
        ? userAnswer === currentQ.a
        : userAnswer === currentQ.correctOption;

    setStats((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      wrong: prev.wrong + (isCorrect ? 0 : 1),
      answers: [
        ...prev.answers,
        { q: currentQ.q, user: userAnswer, correct: isCorrect },
      ],
    }));

    if (currentIndex + 1 >= questions.length) endGame();
    else setCurrentIndex((prev) => prev + 1);
  };

  const endGame = () => {
    stopTimer();
    setGameState("summary");
  };

  const handleFinishButton = () => {
    const finalScore = Math.round(
      (stats.correct / (questions.length || 1)) * 100
    );
    // Kirim data ke Parent untuk diteruskan ke Reflection Modal
    const resultData = {
      type: "Rapid Fire Drill",
      score: finalScore,
      totalQuestions: questions.length,
      mistakes: stats.answers.filter((a) => !a.correct),
      history: stats.answers,
    };
    if (onFinish) onFinish(resultData);
    else onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl relative min-h-[400px] flex flex-col max-h-[90vh]">
        {/* HEADER */}
        {gameState === "playing" && (
          <div className="bg-slate-900 p-4 text-white flex justify-between items-center relative overflow-hidden flex-shrink-0">
            <div
              className="absolute bottom-0 left-0 h-1.5 bg-yellow-400 transition-all duration-1000 linear"
              style={{ width: `${(timeLeft / TOTAL_TIME) * 100}%` }}
            />
            <div className="flex items-center gap-2 relative z-10">
              <ClockIcon className="w-6 h-6 text-yellow-400" />
              <span className="font-mono text-2xl font-bold text-yellow-400">
                {timeLeft}s
              </span>
            </div>
            <span className="text-sm font-medium opacity-80 bg-white/10 px-2 py-1 rounded relative z-10">
              Q{currentIndex + 1}/{questions.length}
            </span>
          </div>
        )}

        <div className="flex-1 p-6 flex flex-col items-center overflow-y-auto custom-scrollbar">
          {/* STATE: INTRO */}
          {gameState === "intro" && (
            <div className="text-center space-y-5 my-auto w-full">
              <div className="w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                <LightningIcon className="w-10 h-10" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  Rapid Fire Drill
                </h2>
                <p className="text-gray-500 text-sm mt-2 leading-relaxed">
                  Jawab cepat dalam <strong>30 Detik</strong>.<br />
                  Fokus & Refleks!
                </p>
              </div>
              <button
                onClick={startGame}
                className="w-full py-4 bg-gradient-to-r from-red-600 to-orange-600 text-white font-bold rounded-xl shadow-lg transform active:scale-95 transition flex items-center justify-center gap-2"
              >
                MULAI SEKARANG <ArrowRightIcon className="w-5 h-5" />
              </button>
              <button
                onClick={onClose}
                className="text-gray-400 text-sm hover:text-gray-600 transition"
              >
                Batal
              </button>
            </div>
          )}

          {/* STATE: LOADING */}
          {gameState === "loading" && (
            <div className="text-center space-y-4 my-auto">
              <div className="w-12 h-12 border-4 border-red-200 border-t-red-600 rounded-full animate-spin mx-auto"></div>
              <p className="font-medium text-gray-600 animate-pulse">
                Menyiapkan Amunisi Soal...
              </p>
            </div>
          )}

          {/* STATE: PLAYING */}
          {gameState === "playing" && questions[currentIndex] && (
            <div className="w-full space-y-6 my-auto animate-scaleIn">
              <h3 className="text-xl font-bold text-gray-800 text-center leading-snug">
                {questions[currentIndex].q}
              </h3>
              <div className="w-full">
                {questions[currentIndex].type === "tf" ? (
                  <div className="grid grid-cols-2 gap-4 h-32">
                    <button
                      onClick={() => handleAnswer(true)}
                      className="bg-emerald-50 text-emerald-700 border-2 border-emerald-200 rounded-2xl font-black text-xl hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition active:scale-95"
                    >
                      BENAR
                    </button>
                    <button
                      onClick={() => handleAnswer(false)}
                      className="bg-rose-50 text-rose-700 border-2 border-rose-200 rounded-2xl font-black text-xl hover:bg-rose-500 hover:text-white hover:border-rose-500 transition active:scale-95"
                    >
                      SALAH
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {questions[currentIndex].options.map((opt, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleAnswer(opt)}
                        className="w-full py-3 px-5 bg-gray-50 border-2 border-gray-100 text-gray-700 font-bold rounded-xl hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 text-left transition active:scale-95"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STATE: SUMMARY */}
          {gameState === "summary" && (
            <div className="w-full space-y-6 text-center animate-fadeIn">
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-gray-800">
                  Sesi Selesai!
                </h3>
                <p className="text-sm text-gray-500">
                  Akurasi:{" "}
                  <span className="font-bold text-gray-800">
                    {Math.round(
                      (stats.correct / (questions.length || 1)) * 100
                    )}
                    %
                  </span>
                </p>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-emerald-50 rounded-xl text-emerald-700 border border-emerald-100">
                  <div className="text-3xl font-bold">{stats.correct}</div>
                  <div className="text-xs uppercase font-bold opacity-70">
                    Benar
                  </div>
                </div>
                <div className="p-3 bg-rose-50 rounded-xl text-rose-700 border border-rose-100">
                  <div className="text-3xl font-bold">{stats.wrong}</div>
                  <div className="text-xs uppercase font-bold opacity-70">
                    Salah
                  </div>
                </div>
              </div>

              {/* BUTTON TOGGLE REVIEW */}
              <button
                onClick={() => setShowReview(!showReview)}
                className="w-full py-2 flex items-center justify-center gap-2 text-sm font-bold text-gray-600 hover:bg-gray-100 rounded-lg transition"
              >
                {showReview ? "Tutup Review" : "Lihat Review Jawaban"}
                <ChevronDownIcon
                  className={`w-4 h-4 transition-transform ${
                    showReview ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* REVIEW LIST (MUNCUL DI SINI) */}
              {showReview && (
                <div className="bg-gray-50 rounded-xl p-3 text-left space-y-2 max-h-48 overflow-y-auto custom-scrollbar border border-gray-200">
                  {stats.answers.map((item, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-lg text-xs border flex items-start gap-3 ${
                        item.correct
                          ? "bg-white border-gray-200"
                          : "bg-red-50 border-red-100"
                      }`}
                    >
                      <div className="shrink-0 mt-0.5">
                        {item.correct ? (
                          <CheckCircleIcon className="w-5 h-5 text-emerald-500" />
                        ) : (
                          <XCircleIcon className="w-5 h-5 text-rose-500" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-800 leading-snug">
                          {item.q}
                        </p>
                        {!item.correct && (
                          <p className="text-red-600 mt-1">
                            Jawab: <strong>{item.user.toString()}</strong>
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TOMBOL LANJUT KE REFLEKSI */}
              <button
                onClick={handleFinishButton}
                className="w-full py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-black transition shadow-lg flex items-center justify-center gap-2"
              >
                Lanjut Refleksi <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ================= ICONS (SVG) ================= */
const LightningIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M13 10V3L4 14h7v7l9-11h-7z"
    />
  </svg>
);
const ClockIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);
const ChevronDownIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
  </svg>
);
const ArrowRightIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M14 5l7 7m0 0l-7 7m7-7H3"
    />
  </svg>
);
const CheckCircleIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);
const XCircleIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);
