// src/components/UnderstandingTestModal.jsx
import { useState, useRef } from "react";
import { createPortal } from "react-dom"; // <--- 1. IMPORT CREATE PORTAL
import { generateAI } from "../services/aiService";
import { aiQueue } from "../utils/aiQueue";

export default function UnderstandingTestModal({
  open,
  onClose,
  noteText,
  onSaved,
}) {
  // Step 0: Input Penjelasan, Step 1: Hasil Evaluasi
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [isListening, setIsListening] = useState(false);

  const inputRef = useRef(null);

  if (!open) return null;

  /* ================= 1. VOICE INPUT ================= */
  const toggleListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Browser tidak mendukung input suara.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "id-ID";
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setAnswer((prev) => (prev ? prev + " " + transcript : transcript));
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  /* ================= 2. SUBMIT EXPLANATION ================= */
  const submit = async () => {
    if (!answer.trim()) {
      alert("Tulis atau ucapkan penjelasanmu dulu ya.");
      return;
    }

    setLoading(true);
    try {
      const prompt = `
BERTINDAK SEBAGAI: Dosen Penguji yang Objektif namun Realistis.

TUJUAN:
Nilai pemahaman pengguna berdasarkan materi referensi dan penjelasan ulang pengguna.

MATERI REFERENSI:
"""
${noteText.slice(0, 12000)}
"""

JAWABAN PENGGUNA:
"""
${answer}
"""

ATURAN PENILAIAN (WAJIB IKUTI):
1. Tentukan dulu 5-10 poin inti terpenting dari materi referensi.
2. Cocokkan jawaban pengguna dengan poin inti tersebut.
3. Jangan menghukum pengguna jika tidak menyebut detail kecil.
4. Fokus pada pemahaman konsep, bukan hafalan kalimat.
5. Jika jawaban pengguna benar tetapi lebih sederhana, tetap beri skor tinggi.
6. Jika ada miskonsepsi besar, turunkan skor signifikan.

RUBRIK SKOR:
- 90-100: Hampir semua poin inti benar dan jelas
- 70-89: Mayoritas poin inti benar, ada yang kurang detail
- 50-69: Beberapa poin benar, tapi masih banyak kekurangan/bolong
- 30-49: Sedikit poin benar, banyak salah/kurang
- 0-29: Hampir tidak nyambung atau dominan salah

OUTPUT HARUS JSON MURNI TANPA TEKS TAMBAHAN:
{
  "score": 0-100,
  "keyPoints": ["poin inti 1", "poin inti 2", "..."],
  "strengths": "jelaskan bagian yang sudah benar",
  "weaknesses": "jelaskan bagian yang kurang/salah",
  "advice": "saran belajar spesifik",
  "misconceptions": ["jika ada miskonsepsi tulis di sini, jika tidak kosongkan []"]
}
`;


      const raw = await aiQueue.enqueue(() =>
        generateAI({ type: "test", prompt })
      );

      let parsed = { score: 0, strengths: "-", weaknesses: "-", advice: "-" };
      try {
        parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
      } catch (e) {
        console.warn("JSON Parse Fail, using fallback", e);
      }

      setResult(parsed);
      setStep(1);
    } catch {
      alert("Gagal menilai jawaban. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  /* ================= 3. HANDLE FINISH ================= */
  const handleFinish = () => {
    // Format data agar sama dengan Rapid Fire, supaya Reflection Modal bisa membacanya
    const resultData = result
      ? {
          type: "Understanding Test", // Label tipe aktivitas
          score: result.score,
          // Mapping data: Di tes pemahaman, 'mistakes' kita anggap kosong karena bukan quiz
          mistakes: [],
          // Kita kirim feedback tekstual ke properti weaknesses agar bisa dibaca AI Refleksi
          weaknesses: result.weaknesses,
          strengths: result.strengths,
          advice: result.advice,
        }
      : null;

    if (onSaved && resultData) {
      onSaved(resultData); // Kirim data yang sudah diformat ke Parent
    }
    onClose();
  };

  /* ================= RENDER (WITH PORTAL) ================= */
  // 2. BUNGKUS DENGAN createPortal KE document.body
  return createPortal(
    // Ubah z-50 menjadi z-[9999] agar pasti paling atas
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-scaleIn">
        {/* HEADER */}
        <div className="px-6 py-4 border-b flex justify-between items-center bg-gray-50">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <BrainIcon /> Tes Pemahaman Mandiri
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <CloseIcon />
          </button>
        </div>

        {/* CONTENT */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
          {/* STEP 0: INPUT PENJELASAN */}
          {step === 0 && (
            <div className="space-y-4">
              <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl text-sm text-indigo-900 leading-relaxed">
                <strong>Tantangan:</strong> Jelaskan kembali poin utama dari
                materi ini dengan bahasamu sendiri. Anggap kamu sedang
                merangkumnya untuk orang lain. Jangan melihat catatan!
              </div>

              <div className="relative">
                <textarea
                  ref={inputRef}
                  className="w-full h-48 border border-gray-300 rounded-xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none leading-relaxed"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Mulai jelaskan di sini... (Klik tombol mikrofon untuk bicara)"
                  disabled={loading}
                  autoFocus
                />

                {/* MIC BUTTON */}
                <button
                  onClick={toggleListening}
                  className={`
                    absolute bottom-3 right-3 p-2.5 rounded-full transition-all shadow-sm flex items-center justify-center
                    ${
                      isListening
                        ? "bg-red-500 text-white animate-pulse shadow-red-200 ring-4 ring-red-100"
                        : "bg-gray-100 text-gray-500 hover:bg-indigo-100 hover:text-indigo-600"
                    }
                  `}
                  title="Gunakan Suara"
                >
                  {isListening ? <MicActiveIcon /> : <MicIcon />}
                </button>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={submit}
                  disabled={loading || !answer.trim()}
                  className="
                    w-full sm:w-auto px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold 
                    shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-95 
                    transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2
                  "
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      Sedang Menganalisis...
                    </>
                  ) : (
                    <>
                      Cek Pemahaman Saya <SendIcon />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 1: HASIL EVALUASI */}
          {step === 1 && result && (
            <div className="space-y-6 text-center animate-fadeIn">
              {/* SCORE CIRCLE */}
              <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="60"
                    stroke="#f3f4f6"
                    strokeWidth="8"
                    fill="none"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="60"
                    stroke={getScoreColor(result.score)}
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray="377"
                    strokeDashoffset={377 - (377 * result.score) / 100}
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-bold text-gray-800">
                    {result.score}
                  </span>
                  <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">
                    Skor
                  </span>
                </div>
              </div>

              {/* FEEDBACK CARDS */}
              <div className="grid gap-3 text-left">
                <FeedbackBox
                  title="Poin Yang Benar"
                  icon={<CheckCircleIcon />}
                  content={result.strengths}
                  color="green"
                />
                <FeedbackBox
                  title="Yang Terlewat / Salah"
                  icon={<XCircleIcon />}
                  content={result.weaknesses}
                  color="red"
                />
                <FeedbackBox
                  title="Saran Perbaikan"
                  icon={<LightbulbIcon />}
                  content={result.advice}
                  color="blue"
                />
              </div>

              <button
                onClick={handleFinish}
                className="w-full py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition"
              >
                Selesai & Tutup
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body // <--- 3. TARGET PORTAL
  );
}

/* ================= HELPERS ================= */

function FeedbackBox({ title, content, color, icon }) {
  const styles = {
    green: "bg-emerald-50 border-emerald-100 text-emerald-900",
    red: "bg-rose-50 border-rose-100 text-rose-900",
    blue: "bg-blue-50 border-blue-100 text-blue-900",
  };

  const iconColors = {
    green: "text-emerald-600",
    red: "text-rose-600",
    blue: "text-blue-600",
  };

  return (
    <div
      className={`p-4 rounded-xl border ${styles[color]} flex gap-3 shadow-sm`}
    >
      <div className={`mt-0.5 ${iconColors[color]}`}>{icon}</div>
      <div>
        <h4 className="font-bold text-xs uppercase mb-1 opacity-70">{title}</h4>
        <p className="text-sm leading-relaxed">{content}</p>
      </div>
    </div>
  );
}

function getScoreColor(s) {
  if (s >= 80) return "#10b981"; // Emerald
  if (s >= 50) return "#f59e0b"; // Amber
  return "#ef4444"; // Rose
}

/* ================= ICONS (SVG) ================= */
const BrainIcon = () => (
  <svg
    className="w-5 h-5 text-indigo-600"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
    />
  </svg>
);
const CloseIcon = () => (
  <svg
    className="w-6 h-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M6 18L18 6M6 6l12 12"
    />
  </svg>
);
const MicIcon = () => (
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
      d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
    />
  </svg>
);
const MicActiveIcon = () => (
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
      d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 18v3"
    />
  </svg>
);
const SendIcon = () => (
  <svg
    className="w-4 h-4"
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
);
const CheckCircleIcon = () => (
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
      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);
const XCircleIcon = () => (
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
      d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);
const LightbulbIcon = () => (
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
      d="M13 10V3L4 14h7v7l9-11h-7z"
    />
  </svg>
);
