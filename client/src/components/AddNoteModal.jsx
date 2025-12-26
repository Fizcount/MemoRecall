// src/components/AddNoteModal.jsx
import { useState, useRef } from "react";
import { addDoc, collection } from "firebase/firestore";
import { db, auth } from "../services/firebaseConfig";
import { generateAI } from "../services/aiService";
import { aiQueue } from "../utils/aiQueue";
import { extractTextFromPDF } from "../utils/pdfHelper";
import SmartNoteInput from "./SmartNoteInput";
import { useNavigate } from "react-router-dom";

export default function AddNoteModal({ open, onClose, fetchNotes }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  if (!open) return null;

  /* ================= HANDLERS ================= */
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Mohon upload file dengan format PDF.");
      return;
    }

    try {
      setIsExtracting(true);
      setError("");
      const extractedText = await extractTextFromPDF(file);
      setText((prev) => (prev ? prev + "\n\n" + extractedText : extractedText));
      e.target.value = null;
    } catch (err) {
      console.error(err);
      setError("Gagal membaca PDF. Pastikan file tidak dikunci.");
    } finally {
      setIsExtracting(false);
    }
  };

  const save = async () => {
    if (!text.trim()) {
      setError("Catatan tidak boleh kosong.");
      return;
    }
    if (!auth.currentUser) {
      setError("Silakan login terlebih dahulu.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const prompt = `
        Analisis teks catatan berikut. Berikan output JSON murni tanpa markdown.
        Tentukan:
        1. "category": Kategori singkat (max 2 kata).
        2. "icon": Satu emoji/simbol yang cocok.
        Teks: "${text.substring(0, 500)}..."
      `;

      const rawResponse = await aiQueue.enqueue(() =>
        generateAI({ type: "classify", prompt: prompt })
      );

      let parsed = { category: "General", icon: "📝" };
      try {
        const cleanJson = rawResponse.replace(/```json|```/g, "").trim();
        parsed = JSON.parse(cleanJson);
      } catch (e) {
        console.warn("AI JSON parse fail, using default", e);
      }

      const docRef = await addDoc(collection(db, "notes"), {
        text: text.trim(),
        category: parsed.category || "General",
        icon: parsed.icon || "📝",
        createdAt: Date.now(),
        quizzes: [],
        understandingTests: [],
        summary: "",
        owner: auth.currentUser.uid,
        nextReviewAt: null,
        lastReviewedAt: null,
      });

      setText("");
      if (fetchNotes) fetchNotes();
      onClose();
      navigate(`/note/${docRef.id}`);
    } catch (err) {
      console.error(err);
      setError("Gagal menyimpan. Coba lagi nanti.");
    } finally {
      setLoading(false);
    }
  };

  /* ================= RENDER ================= */
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div
        className="
        relative w-full max-w-2xl 
        bg-white/80 backdrop-blur-2xl 
        border border-white/60 
        rounded-3xl shadow-2xl 
        overflow-hidden
        flex flex-col max-h-[90vh]
        animate-scaleIn
      "
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100/50 flex justify-between items-center bg-white/40">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
              <DocumentPlusIcon />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Catatan Baru</h3>
              <p className="text-xs text-gray-500">
                Tulis ide atau upload PDF untuk dianalisis AI
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100/80 transition text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon />
          </button>
        </div>

        {/* Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Upload Area */}
          <div className="flex justify-end">
            <input
              type="file"
              accept=".pdf"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current.click()}
              disabled={isExtracting || loading}
              className={`
                group relative overflow-hidden
                flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold
                transition-all duration-300
                ${
                  isExtracting
                    ? "bg-indigo-50 text-indigo-400 cursor-wait"
                    : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:shadow-md hover:-translate-y-0.5"
                }
              `}
            >
              {isExtracting ? (
                <>
                  <SpinnerIcon className="text-indigo-600" />
                  <span className="animate-pulse">Mengekstrak PDF...</span>
                </>
              ) : (
                <>
                  <CloudArrowUpIcon />
                  <span>Upload PDF</span>
                </>
              )}
            </button>
          </div>

          {/* Editor Area */}
          <div className="bg-white/60 border border-white/50 rounded-2xl shadow-sm focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
            <SmartNoteInput
              value={text}
              onChange={(val) => {
                setText(val);
                if (error) setError("");
              }}
              placeholder="Mulai mengetik atau paste materi di sini..."
              className="bg-transparent"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs text-red-600 font-medium bg-red-50 p-3 rounded-lg border border-red-100">
              <ExclamationIcon /> {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100/50 flex justify-end gap-3 items-center backdrop-blur-md">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm text-gray-600 font-semibold hover:bg-gray-200/50 rounded-xl transition"
          >
            Batal
          </button>

          <button
            onClick={save}
            disabled={loading || isExtracting}
            className={`
              flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white shadow-lg shadow-indigo-200
              transition-all active:scale-95
              ${
                loading || isExtracting
                  ? "bg-indigo-400 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-300"
              }
            `}
          >
            {loading ? (
              <>
                <SpinnerIcon className="text-white" />
                <span>AI Analyzing...</span>
              </>
            ) : (
              <>
                <span>Simpan Catatan</span>
                <ArrowRightIcon />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Animation Styles */}
      <style>{`
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-scaleIn {
          animation: scaleIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}

/* ================= ICONS (SVG) ================= */

const DocumentPlusIcon = () => (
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
      d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
);

const CloudArrowUpIcon = () => (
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
      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
    />
  </svg>
);

const XMarkIcon = () => (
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

const ExclamationIcon = () => (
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
      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

const ArrowRightIcon = () => (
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

const SpinnerIcon = ({ className }) => (
  <svg
    className={`animate-spin h-4 w-4 ${className}`}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    ></circle>
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    ></path>
  </svg>
);
