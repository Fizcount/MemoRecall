// src/components/LearningReflectionModal.jsx
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  analyzeMetacognition,
  saveReflectionEntry,
} from "../services/reflectionService";

export default function LearningReflectionModal({
  open,
  onClose,
  activityData,
  noteId,
  onSaved,
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  // State Input
  const [reflection, setReflection] = useState({
    understood: "",
    confused: "",
    whyMistake: "",
    action: "completed", // Default value karena UI pilihan dihapus
  });

  // --- LOGIC USER ID ---
  const getPersistentUserId = () => {
    let storedId = localStorage.getItem("memo_user_id");
    if (!storedId) {
      storedId =
        "user_" +
        Date.now().toString(36) +
        Math.random().toString(36).substr(2);
      localStorage.setItem("memo_user_id", storedId);
    }
    return storedId;
  };
  const userId = getPersistentUserId();

  useEffect(() => {
    if (open) {
      setReflection({
        understood: "",
        confused: "",
        whyMistake: "",
        action: "completed",
      });
      setShowDetails(false);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [open]);

  if (!open) return null;

  // --- SUBMIT HANDLER ---
  const handleSubmit = async () => {
    if (!reflection.understood.trim() && !reflection.confused.trim()) {
      alert(
        "Mohon isi bagian 'Apa yang dipahami' atau 'Apa yang membingungkan'."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Analisis AI
      const aiResult = await analyzeMetacognition(reflection, activityData);

      // 2. Simpan ke Firebase
      await saveReflectionEntry(
        userId,
        noteId,
        activityData,
        reflection,
        aiResult
      );

      // 3. Callback ke Parent
      if (onSaved) {
        onSaved(reflection);
      }

      onClose();
    } catch (error) {
      alert(`Gagal menyimpan: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ================= PREVIEW CONTENT (ADAPTIF) ================= */
  const renderPreviewContent = () => {
    if (!activityData) return null;

    const isRapidFire =
      activityData.type.includes("Rapid Fire") ||
      (activityData.history?.[0] &&
        Object.prototype.hasOwnProperty.call(
          activityData.history[0],
          "correct"
        ));

    // 1. TIPE: RAPID FIRE
    if (isRapidFire) {
      const list = activityData.history || activityData.mistakes || [];
      return (
        <div className="space-y-2">
          {list.map((item, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-lg text-xs sm:text-sm border flex gap-3 items-start ${
                item.correct
                  ? "bg-emerald-50 border-emerald-100"
                  : "bg-rose-50 border-rose-100"
              }`}
            >
              <div
                className={`mt-0.5 ${
                  item.correct ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {item.correct ? <CheckIcon /> : <XMarkIcon />}
              </div>
              <div>
                <p
                  className={`font-medium ${
                    item.correct ? "text-emerald-800" : "text-rose-800"
                  }`}
                >
                  {item.q}
                </p>
                {!item.correct && (
                  <p className="text-xs text-rose-600 mt-1">
                    Jawab: <strong>{item.user.toString()}</strong>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      );
    }

    // 2. TIPE: TEACH AI
    if (
      activityData.type.includes("Feynman") ||
      (activityData.history && activityData.history[0]?.role)
    ) {
      return (
        <div className="space-y-3 p-1">
          {activityData.history.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[90%] px-3 py-2 rounded-lg text-xs leading-relaxed ${
                  msg.role === "user"
                    ? "bg-indigo-100 text-indigo-900 rounded-tr-none"
                    : "bg-gray-100 text-gray-800 rounded-tl-none"
                }`}
              >
                <strong className="block text-[10px] opacity-70 mb-0.5">
                  {msg.role === "user" ? "Kamu" : "AI"}
                </strong>
                {msg.text.substring(0, 120)}...
              </div>
            </div>
          ))}
        </div>
      );
    }

    // 3. TIPE: UNDERSTANDING TEST
    if (activityData.type.includes("Understanding")) {
      return (
        <div className="space-y-3 text-sm">
          <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100">
            <div className="flex items-center gap-2 text-emerald-800 mb-1 font-bold">
              <ThumbUpIcon className="w-4 h-4" /> Kekuatan:
            </div>
            <p className="text-emerald-700 text-xs leading-relaxed">
              {activityData.strengths || "-"}
            </p>
          </div>
          <div className="bg-amber-50 p-3 rounded-lg border border-amber-100">
            <div className="flex items-center gap-2 text-amber-800 mb-1 font-bold">
              <ExclamationIcon className="w-4 h-4" /> Kelemahan:
            </div>
            <p className="text-amber-700 text-xs leading-relaxed">
              {activityData.weaknesses || "-"}
            </p>
          </div>
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
            <div className="flex items-center gap-2 text-blue-800 mb-1 font-bold">
              <LightBulbIcon className="w-4 h-4" /> Saran:
            </div>
            <p className="text-blue-700 text-xs leading-relaxed">
              {activityData.advice || "-"}
            </p>
          </div>
        </div>
      );
    }

    return (
      <p className="text-gray-500 text-sm italic">Tidak ada detail tersedia.</p>
    );
  };

  /* ================= RENDER UI (PORTAL) ================= */
  return createPortal(
    <div className="fixed inset-0 z-[9999] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] relative z-50">
        {/* HEADER */}
        <div className="bg-indigo-50 px-6 py-4 border-b border-indigo-100 flex justify-between items-center flex-shrink-0">
          <div>
            <h2 className="text-lg font-bold text-indigo-900 flex items-center gap-2">
              <SparklesIcon className="w-5 h-5 text-indigo-600" />
              Jeda Refleksi
            </h2>
            <p className="text-xs text-indigo-600 mt-0.5">
              Skor: <strong>{activityData?.score || 0}%</strong> •{" "}
              {activityData?.type}
            </p>
          </div>
          <div className="bg-white p-2 rounded-full shadow-sm">
            <BrainIcon className="w-6 h-6 text-indigo-500" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
          {/* === PREVIEW SECTION === */}
          <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="w-full px-4 py-3 bg-gray-50 flex justify-between items-center text-sm font-bold text-gray-700 hover:bg-gray-100 transition"
            >
              <span className="flex items-center gap-2">
                <ChartBarIcon className="w-4 h-4 text-gray-500" />
                Review Aktivitas Tadi
              </span>
              <ChevronDownIcon
                className={`w-4 h-4 transition-transform ${
                  showDetails ? "rotate-180" : ""
                }`}
              />
            </button>
            {showDetails && (
              <div className="bg-white p-3 max-h-60 overflow-y-auto custom-scrollbar border-t border-gray-100">
                {renderPreviewContent()}
              </div>
            )}
          </div>

          {/* FORM REFLEKSI (TANPA ACTION BUTTONS) */}
          <div className="space-y-6">
            <div className="grid gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <CheckCircleIcon className="w-4 h-4 text-emerald-500" />
                  Apa konsep yang paling kamu pahami?
                </label>
                <textarea
                  className="w-full p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl text-sm focus:ring-2 focus:ring-emerald-400 outline-none resize-none transition"
                  rows="2"
                  placeholder="Contoh: Saya akhirnya paham cara kerja..."
                  value={reflection.understood}
                  onChange={(e) =>
                    setReflection({ ...reflection, understood: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <QuestionMarkCircleIcon className="w-4 h-4 text-amber-500" />
                  Bagian mana yang masih ragu?
                </label>
                <textarea
                  className="w-full p-3 bg-amber-50/50 border border-amber-100 rounded-xl text-sm focus:ring-2 focus:ring-amber-400 outline-none resize-none transition"
                  rows="2"
                  placeholder="Contoh: Masih bingung membedakan..."
                  value={reflection.confused}
                  onChange={(e) =>
                    setReflection({ ...reflection, confused: e.target.value })
                  }
                />
              </div>

              {/* Input 'Kenapa Salah' (Conditional) */}
              {(activityData?.mistakes?.length > 0 ||
                (activityData?.weaknesses && activityData.score < 100)) && (
                <div className="space-y-2 animate-fadeIn">
                  <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <WrenchScrewdriverIcon className="w-4 h-4 text-rose-500" />
                    Apa kendala/kesalahan terbesarmu?
                  </label>
                  <textarea
                    className="w-full p-3 bg-rose-50/50 border border-rose-100 rounded-xl text-sm focus:ring-2 focus:ring-rose-400 outline-none resize-none transition"
                    rows="2"
                    placeholder="Kurang teliti? Salah konsep dasar?"
                    value={reflection.whyMistake}
                    onChange={(e) =>
                      setReflection({
                        ...reflection,
                        whyMistake: e.target.value,
                      })
                    }
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-5 bg-gray-50 border-t flex gap-3 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-3 text-gray-500 font-bold text-sm hover:bg-gray-200 rounded-xl transition"
          >
            Lewati
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow hover:bg-indigo-700 active:scale-95 transition flex justify-center items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Menyimpan...
              </>
            ) : (
              "Simpan Refleksi"
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ================= ICONS (SVG) ================= */
const CheckIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);
const XMarkIcon = ({ className = "w-5 h-5" }) => (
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
      d="M6 18L18 6M6 6l12 12"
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
const BrainIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.5}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
    />
  </svg>
);
const SparklesIcon = ({ className = "w-5 h-5" }) => (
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
      d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
    />
  </svg>
);
const ChartBarIcon = ({ className = "w-5 h-5" }) => (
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
      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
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
const QuestionMarkCircleIcon = ({ className = "w-5 h-5" }) => (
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
      d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);
const WrenchScrewdriverIcon = ({ className = "w-5 h-5" }) => (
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
      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37.996.608 2.296.07 2.572-1.065z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>
);
const ThumbUpIcon = ({ className = "w-5 h-5" }) => (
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
      d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
    />
  </svg>
);
const ExclamationIcon = ({ className = "w-5 h-5" }) => (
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
      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
    />
  </svg>
);
const LightBulbIcon = ({ className = "w-5 h-5" }) => (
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
      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
    />
  </svg>
);
