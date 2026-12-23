// src/components/WrongAnswersReview.jsx
import { useState } from "react";

const DEFAULT_WRONG_ANSWERS = [
  {
    id: "wa-1",
    topic: "Algoritma SM-2",
    question:
      "Pada algoritma SM-2, apa yang terjadi pada interval pengulangan jika nilai kualitas jawaban pengguna berada di bawah 3 (q < 3)?",
    userAnswer: "Interval tetap dilanjutkan dan hanya dikurangi 20%",
    correctAnswer: "Interval di-reset kembali ke 1 hari dan pengulangan dimulai dari awal",
    explanation:
      "Nilai q < 3 menandakan materi belum diingat dengan baik. Oleh karena itu, SM-2 mereset jumlah pengulangan ke 0 dan mengatur interval berikutnya menjadi 1 hari agar konsep segera diperkuat kembali.",
  },
  {
    id: "wa-2",
    topic: "Active Recall",
    question:
      "Manakah strategi belajar yang paling efektif menurut prinsip Active Recall?",
    userAnswer: "Membaca ulang catatan berkali-kali sambil menstabilo teks",
    correctAnswer: "Menguji diri sendiri dengan menjawab pertanyaan tanpa melihat catatan",
    explanation:
      "Active Recall melatih otak untuk menarik informasi dari memori secara aktif (retrieval practice), yang terbukti memperkuat koneksi saraf lebih baik dibandingkan membaca pasif.",
  },
  {
    id: "wa-3",
    topic: "Spaced Repetition",
    question:
      "Mengapa jadwal review pada MemoRecall mengikuti kurva lupa Ebbinghaus?",
    userAnswer: "Agar semua catatan selalu diulang setiap hari dengan durasi yang sama",
    correctAnswer: "Untuk mengingatkan pengguna tepat sebelum memori mulai menurun drastis",
    explanation:
      "Pengulangan berjarak menjadwalkan review di titik kritis sebelum informasi terlupakan. Semakin sering kamu menjawab dengan baik, semakin panjang jarak antar jadwal review berikutnya.",
  },
];

export default function WrongAnswersReview({
  questions = DEFAULT_WRONG_ANSWERS,
  onRetry,
}) {
  const safeQuestions = Array.isArray(questions) ? questions : [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);

  // Empty state jika tidak ada soal yang salah
  if (safeQuestions.length === 0) {
    return (
      <section
        aria-label="Review Soal Salah"
        className="w-full rounded-3xl bg-white/60 backdrop-blur-xl border border-white/60 shadow-lg p-6 sm:p-8 text-center"
      >
        <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-sm mb-4">
          <CheckCircleIcon className="w-8 h-8" />
        </div>
        <h3 className="text-lg sm:text-xl font-bold text-gray-800">
          Semua soal sudah benar
        </h3>
        <p className="text-sm text-gray-500 mt-1.5 max-w-md mx-auto leading-relaxed">
          Kerja bagus! Tidak ada soal yang perlu diulang saat ini. Pertahankan
          ritme Active Recall dan jadwal review harianmu.
        </p>
      </section>
    );
  }

  const safeIndex = Math.min(currentIndex, safeQuestions.length - 1);
  const current = safeQuestions[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === safeQuestions.length - 1;

  const handlePrev = () => {
    if (isFirst) return;
    setCurrentIndex((prev) => Math.max(0, prev - 1));
    setShowExplanation(false);
  };

  const handleNext = () => {
    if (isLast) return;
    setCurrentIndex((prev) => Math.min(safeQuestions.length - 1, prev + 1));
    setShowExplanation(false);
  };

  return (
    <section
      aria-label="Review Soal Salah"
      className="w-full rounded-3xl bg-white/60 backdrop-blur-xl border border-white/60 shadow-lg overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-white/60 bg-white/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 text-white flex items-center justify-center shadow-md flex-shrink-0">
            <BookOpenIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-gray-800 leading-tight">
              Review Soal Salah
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {current.topic || "Materi Umum"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span
            aria-live="polite"
            className="text-xs font-semibold text-gray-600 bg-white/80 border border-gray-200/80 px-3 py-1 rounded-full"
          >
            Soal {safeIndex + 1} dari {safeQuestions.length}
          </span>
          <span className="text-[11px] font-bold text-rose-700 bg-rose-100 border border-rose-200/80 px-3 py-1 rounded-full">
            Perlu Diulang
          </span>
        </div>
      </div>

      {/* Konten Soal */}
      <div className="p-5 sm:p-6 space-y-5">
        {/* Pertanyaan */}
        <div className="rounded-2xl bg-white/75 border border-white/80 p-4 sm:p-5 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-1.5">
            Pertanyaan
          </p>
          <p className="text-sm sm:text-base font-semibold text-gray-800 leading-relaxed">
            {current.question}
          </p>
        </div>

        {/* Perbandingan Jawaban */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-rose-50/90 border border-rose-200 p-4">
            <div className="flex items-center gap-2 text-rose-700 text-xs font-bold uppercase tracking-wide mb-1.5">
              <XCircleIcon className="w-4 h-4 flex-shrink-0" />
              <span>Jawabanmu</span>
            </div>
            <p className="text-sm text-rose-900 leading-relaxed">
              {current.userAnswer}
            </p>
          </div>

          <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 p-4">
            <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold uppercase tracking-wide mb-1.5">
              <CheckCircleIcon className="w-4 h-4 flex-shrink-0" />
              <span>Jawaban Benar</span>
            </div>
            <p className="text-sm text-emerald-900 leading-relaxed">
              {current.correctAnswer}
            </p>
          </div>
        </div>

        {/* Toggle Pembahasan */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => setShowExplanation((prev) => !prev)}
            aria-expanded={showExplanation}
            aria-label={
              showExplanation
                ? "Sembunyikan pembahasan soal"
                : "Lihat pembahasan soal"
            }
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/80 transition active:scale-95"
          >
            <LightBulbIcon className="w-4 h-4" />
            <span>
              {showExplanation ? "Sembunyikan pembahasan" : "Lihat pembahasan"}
            </span>
          </button>

          {showExplanation && (
            <div className="rounded-2xl bg-indigo-50/80 border border-indigo-200/70 p-4 text-sm text-indigo-950 leading-relaxed">
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-1">
                Pembahasan Singkat
              </p>
              <p>{current.explanation || "Belum ada pembahasan untuk soal ini."}</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer Navigasi & Latih Ulang */}
      <div className="px-5 py-4 sm:px-6 border-t border-white/60 bg-white/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            disabled={isFirst}
            aria-label="Soal sebelumnya"
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition ${
              isFirst
                ? "bg-gray-100/70 border-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-white/80 hover:bg-white border-gray-200 text-gray-700 shadow-sm active:scale-95"
            }`}
          >
            <ChevronLeftIcon className="w-4 h-4" />
            <span>Sebelumnya</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={isLast}
            aria-label="Soal berikutnya"
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition ${
              isLast
                ? "bg-gray-100/70 border-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-white/80 hover:bg-white border-gray-200 text-gray-700 shadow-sm active:scale-95"
            }`}
          >
            <span>Berikutnya</span>
            <ChevronRightIcon className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onRetry?.(current)}
          aria-label="Latih ulang soal ini"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-md transition active:scale-95"
        >
          <RefreshIcon className="w-4 h-4" />
          <span>Latih Ulang Soal Ini</span>
        </button>
      </div>
    </section>
  );
}

/* ================= ICONS (SVG) ================= */
const BookOpenIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
    />
  </svg>
);

const CheckCircleIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const XCircleIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const LightBulbIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
    />
  </svg>
);

const ChevronLeftIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
  </svg>
);

const ChevronRightIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

const RefreshIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
    />
  </svg>
);
