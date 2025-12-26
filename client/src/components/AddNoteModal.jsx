// src/components/AddNoteModal.jsx
import { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { db, auth } from "../services/firebaseConfig";
import { generateAI } from "../services/aiService"; // ✅ Pakai Service Pusat
import { aiQueue } from "../utils/aiQueue";
import SmartNoteInput from "./SmartNoteInput";
import { useNavigate } from "react-router-dom";

export default function AddNoteModal({ open, onClose, fetchNotes }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(""); // ✅ State untuk error UI
  const navigate = useNavigate();

  if (!open) return null;

  const save = async () => {
    // 1. Validasi Sederhana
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

      // 2. Prompt Engineering (Kategori & Ikon)
      const prompt = `
        Analisis teks catatan berikut. Berikan output JSON murni tanpa markdown.
        Tentukan:
        1. "category": Kategori singkat (max 2 kata) contoh: Ide, Tugas, Kuliah, Coding, Harian.
        2. "icon": Satu emoji yang paling relevan.
        
        Teks: "${text.substring(0, 500)}..."
      `;

      // 3. Panggil AI lewat Queue & Service Terpusat
      // Kita pakai 'classify' atau 'summary' tipe, atau custom call
      const rawResponse = await aiQueue.enqueue(() =>
        generateAI({ 
          type: "classify", // Pastikan type ini ada di aiService atau pakai generic
          prompt: prompt 
        })
      );

      // 4. Parsing JSON yang Aman
      let parsed = { category: "General", icon: "📝" };
      try {
        // Bersihkan markdown block ```json ... ``` jika ada
        const cleanJson = rawResponse.replace(/```json|```/g, "").trim();
        parsed = JSON.parse(cleanJson);
      } catch (e) {
        console.warn("AI JSON parse fail, using default", e);
      }

      // 5. Simpan ke Firestore
      const docRef = await addDoc(collection(db, "notes"), {
        text: text.trim(),
        category: parsed.category || "General",
        icon: parsed.icon || "📝",
        createdAt: Date.now(),
        quizzes: [],
        understandingTests: [],
        summary: "",
        owner: auth.currentUser.uid,
        // Tambahkan field default untuk spaced repetition
        nextReviewAt: null, 
        lastReviewedAt: null,
      });

      // 6. Cleanup & Redirect
      setText("");
      setLoading(false);
      if (fetchNotes) fetchNotes();
      onClose();
      navigate(`/note/${docRef.id}`);

    } catch (err) {
      console.error(err);
      setLoading(false);
      setError("Gagal menyimpan. Coba lagi nanti.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop Blur */}
      <div 
        className="absolute inset-0 bg-black/30 backdrop-blur-sm transition-opacity" 
        onClick={onClose} 
      />

      {/* Modal Content (Glassmorphism) */}
      <div className="
        relative w-full max-w-lg 
        bg-white/90 backdrop-blur-xl 
        border border-white/50 
        rounded-3xl shadow-2xl 
        overflow-hidden
        animate-scaleIn
      ">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white/50">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <span className="text-xl">✨</span> Catatan Baru
          </h3>
          <button 
            onClick={onClose} 
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition text-gray-500"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <SmartNoteInput 
            value={text} 
            onChange={(val) => {
              setText(val);
              if (error) setError(""); // Hapus error saat mengetik
            }} 
          />
          
          {/* Error Message (Inline, bukan Alert) */}
          {error && (
            <p className="mt-2 text-xs text-red-500 font-medium animate-pulse">
              ⚠️ {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50/50 flex justify-end gap-3 items-center">
          <button 
            onClick={onClose} 
            className="px-4 py-2 text-sm text-gray-600 font-medium hover:bg-gray-100 rounded-xl transition"
          >
            Batal
          </button>

          <button
            onClick={save}
            disabled={loading}
            className={`
              flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold text-white shadow-lg shadow-indigo-200
              transition-all active:scale-95
              ${loading ? "bg-indigo-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700"}
            `}
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>AI Analyzing...</span>
              </>
            ) : (
              <>
                <span>Simpan</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Animation Style */}
      <style>{`
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-scaleIn {
          animation: scaleIn 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
}