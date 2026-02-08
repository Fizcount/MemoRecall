// src/components/AddNoteModal.jsx
import { Fragment, useState, useEffect, useRef } from "react";
import { Dialog, Transition, Switch } from "@headlessui/react";
import { useNavigate } from "react-router-dom";
import { addDoc, collection } from "firebase/firestore";
import { db, auth } from "../services/firebaseConfig";
import { generateAI } from "../services/aiService";
import { aiQueue } from "../utils/aiQueue";
import { extractTextFromPDF } from "../utils/pdfHelper";
import SmartNoteInput from "./SmartNoteInput";

import Joyride, { STATUS } from "react-joyride";
import { modalSteps, defaultTourOptions } from "../utils/tourData";

export default function AddNoteModal({ open, onClose, fetchNotes }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState("");

  const [isAutoMode, setIsAutoMode] = useState(true);
  const [manualTitle, setManualTitle] = useState("");
  const [manualCategory, setManualCategory] = useState("");
  const [manualIcon, setManualIcon] = useState("");

  const [runModalTour, setRunModalTour] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      const hasSeen = localStorage.getItem("hasSeenModalTour");
      if (!hasSeen) {
        setRunModalTour(false);
        const timer = setTimeout(() => setRunModalTour(true), 600);
        return () => clearTimeout(timer);
      }
    } else {
      setRunModalTour(false);
      setText("");
      setIsAutoMode(true);
      setManualTitle("");
      setManualCategory("");
      setManualIcon("");
    }
  }, [open]);

  const handleJoyrideCallback = (data) => {
    const { status } = data;
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status)) {
      setRunModalTour(false);
      localStorage.setItem("hasSeenModalTour", "true");
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || file.type !== "application/pdf") return;
    try {
      setIsExtracting(true);
      setError("");
      const extractedText = await extractTextFromPDF(file);
      setText((prev) => (prev ? prev + "\n\n" + extractedText : extractedText));
      e.target.value = null;
    } catch {
      setError("Gagal membaca PDF.");
    } finally {
      setIsExtracting(false);
    }
  };

  const save = async () => {
    if (!text.trim()) return setError("Catatan tidak boleh kosong.");
    if (!auth.currentUser) return setError("Silakan login.");

    try {
      setLoading(true);
      setError("");

      let finalTitle = "",
        finalCategory = "General",
        finalIcon = "📝";

      if (isAutoMode) {
        // ==============================
        // PROMPT AI (IMPROVED + STRICT)
        // ==============================
        const prompt = `
Kamu adalah AI classifier untuk aplikasi catatan.
Tugasmu hanya menentukan 3 hal: title, category, icon.

⚠️ OUTPUT HARUS 100% JSON VALID.
⚠️ Jangan gunakan markdown.
⚠️ Jangan gunakan \`\`\`.
⚠️ Jangan menambahkan penjelasan apapun.

Format output WAJIB persis seperti ini:
{
  "title": "....",
  "category": "....",
  "icon": "🙂"
}

Aturan ketat:
1. "title" maksimal 6 kata, harus singkat dan jelas.
2. "category" maksimal 2 kata (contoh: "Kuliah", "Coding", "Bisnis", "Pribadi", "Jurnal", "Tugas", "Ide", "Catatan").
3. "icon" HARUS 1 emoji saja (bukan teks, bukan 2 kata, bukan simbol ASCII).
4. Jika ragu memilih icon, gunakan default: "📝"
5. Jika ragu memilih category, gunakan default: "General"
6. Jangan pernah mengosongkan field.

Teks catatan:
${text.substring(0, 1500)}
        `;

        const rawResponse = await aiQueue.enqueue(() =>
          generateAI({ type: "classify", prompt }),
        );

        try {
          // ==============================
          // CLEAN JSON RESPONSE (STRONGER)
          // ==============================
          const cleanJson = rawResponse
            .replace(/```json/gi, "")
            .replace(/```/g, "")
            .trim();

          const parsed = JSON.parse(cleanJson);
<<<<<<< Updated upstream

          finalTitle = parsed.title?.trim() || "Catatan Baru";
          finalCategory = parsed.category?.trim() || "General";
          finalIcon = parsed.icon?.trim() || "📝";

          // ==============================
          // VALIDASI ICON (HARUS EMOJI)
          // ==============================
          const emojiMatch = finalIcon.match(/\p{Extended_Pictographic}/u);
          finalIcon = emojiMatch ? emojiMatch[0] : "📝";

          // kalau icon kepanjangan (misal "📚 Buku")
          if (finalIcon.length > 4) {
            finalIcon = "📝";
          }

          // validasi tambahan: category/title jangan kosong
          if (!finalTitle) finalTitle = "Catatan Baru";
          if (!finalCategory) finalCategory = "General";
        } catch (e) {
=======
          finalTitle = parsed.title || "Catatan Baru";
          finalCategory = parsed.category || "General";
          finalIcon = parsed.icon || "📝";
        } catch {
>>>>>>> Stashed changes
          finalTitle = "Catatan Baru";
          finalCategory = "General";
          finalIcon = "📝";
        }
      } else {
        finalTitle = manualTitle.trim() || "Catatan Tanpa Judul";
        finalCategory = manualCategory.trim() || "Manual";
        finalIcon = manualIcon.trim() || "📝";
      }

      const docRef = await addDoc(collection(db, "notes"), {
        text: text.trim(),
        title: finalTitle,
        category: finalCategory,
        icon: finalIcon,
        createdAt: Date.now(),
        quizzes: [],
        understandingTests: [],
        summary: "",
        owner: auth.currentUser.uid,
        nextReviewAt: null,
        lastReviewedAt: null,
      });

      if (fetchNotes) fetchNotes();
      onClose();
      navigate(`/note/${docRef.id}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:scale-95"
            >
              <Dialog.Panel
                id="modal-content"
                className="relative transform overflow-hidden rounded-3xl bg-white text-left shadow-2xl transition-all sm:my-8 w-full sm:max-w-2xl border border-white/60"
              >
                <Joyride
                  steps={modalSteps}
                  run={runModalTour}
                  continuous
                  showSkipButton
                  showProgress
                  callback={handleJoyrideCallback}
                  {...defaultTourOptions}
                  spotlightPadding={5}
                  floaterProps={{ disableAnimation: true }}
                />

                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100/50 flex justify-between items-center bg-gray-50/50">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                      <DocumentPlusIcon />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">
                        Catatan Baru
                      </h3>
                      <p className="text-xs text-gray-500">
                        {isAutoMode
                          ? "AI akan melengkapi detailnya"
                          : "Mode manual aktif"}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition text-gray-400"
                  >
                    <XMarkIcon />
                  </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-4">
                  {/* --- TOP ACTIONS: COMPACT & SEJAJAR --- */}
                  <div className="flex items-center justify-between gap-4">
                    {/* TOGGLE AREA - COMPACT */}
                    <div
                      id="mode-switch-area"
                      className="flex items-center gap-3 bg-gray-50 px-3 py-2 rounded-xl border border-gray-200/60"
                    >
                      <Switch
                        checked={isAutoMode}
                        onChange={setIsAutoMode}
                        className={`${
                          isAutoMode ? "bg-indigo-600" : "bg-gray-300"
                        } relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none`}
                      >
                        <span
                          className={`${
                            isAutoMode ? "translate-x-5" : "translate-x-1"
                          } inline-block h-3 w-3 transform rounded-full bg-white transition-transform`}
                        />
                      </Switch>
                      <span className="text-xs font-bold text-gray-700 whitespace-nowrap">
                        {isAutoMode ? "Otomatis" : "Manual"}
                      </span>
                    </div>

                    {/* UPLOAD BUTTON - COMPACT */}
                    <div className="flex-shrink-0">
                      <input
                        type="file"
                        accept=".pdf"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <button
                        id="ai-features"
                        onClick={() => fileInputRef.current.click()}
                        disabled={isExtracting || loading}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm border border-gray-100 bg-white text-indigo-600 hover:bg-indigo-50 active:scale-95"
                      >
                        {isExtracting ? (
                          <span className="animate-pulse">Extracting...</span>
                        ) : (
                          <>
                            <CloudArrowUpIcon className="w-4 h-4" />
                            <span>Upload PDF</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* --- MANUAL FORM --- */}
                  <Transition
                    show={!isAutoMode}
                    as={Fragment}
                    enter="transition ease-out duration-200"
                    enterFrom="opacity-0 -translate-y-2 scale-95"
                    enterTo="opacity-100 translate-y-0 scale-100"
                    leave="transition ease-in duration-150"
                    leaveFrom="opacity-100 translate-y-0 scale-100"
                    leaveTo="opacity-0 -translate-y-2 scale-95"
                  >
                    <div className="grid grid-cols-6 gap-3 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                      <div className="col-span-6 sm:col-span-3">
                        <label className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                          Judul
                        </label>
                        <input
                          type="text"
                          value={manualTitle}
                          onChange={(e) => setManualTitle(e.target.value)}
                          placeholder="Judul catatan..."
                          className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 outline-none font-semibold text-gray-700"
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-2">
                        <label className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                          Kategori
                        </label>
                        <input
                          type="text"
                          value={manualCategory}
                          onChange={(e) => setManualCategory(e.target.value)}
                          placeholder="Biologi, IT..."
                          className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 outline-none"
                        />
                      </div>
                      <div className="col-span-2 sm:col-span-1 text-center">
                        <label className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                          Ikon
                        </label>
                        <input
                          type="text"
                          value={manualIcon}
                          onChange={(e) => setManualIcon(e.target.value)}
                          maxLength={2}
                          placeholder="📝"
                          className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm text-center focus:ring-2 focus:ring-indigo-200 outline-none"
                        />
                      </div>
                    </div>
                  </Transition>

                  {/* Editor Area */}
                  <div
                    id="input-content"
                    className="bg-white border border-gray-200 rounded-2xl shadow-sm focus-within:ring-2 focus-within:ring-indigo-100 transition-all"
                  >
                    <SmartNoteInput
                      value={text}
                      onChange={(val) => {
                        setText(val);
                        if (error) setError("");
                      }}
                      placeholder="Mulai mengetik atau paste materi di sini..."
                      className="bg-transparent w-full p-4 outline-none resize-none text-gray-700 placeholder-gray-400 min-h-[220px]"
                    />
                  </div>

                  {error && (
                    <div className="text-xs text-red-600 font-medium bg-red-50 p-3 rounded-xl border border-red-100 flex items-center gap-2">
                      <ExclamationIcon /> {error}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100/50 flex justify-end gap-3 items-center">
                  <button
                    onClick={onClose}
                    className="px-5 py-2 text-sm text-gray-500 font-bold hover:text-gray-700 transition"
                  >
                    Batal
                  </button>
                  <button
                    id="btn-save"
                    onClick={save}
                    disabled={loading || isExtracting}
                    className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-bold text-white shadow-lg transition-all active:scale-95 ${
                      loading || isExtracting
                        ? "bg-indigo-400 cursor-not-allowed"
                        : "bg-indigo-600 hover:bg-indigo-700"
                    }`}
                  >
                    {loading ? (
                      <SpinnerIcon className="text-white" />
                    ) : (
                      <span>Simpan</span>
                    )}
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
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

const CloudArrowUpIcon = ({ className }) => (
  <svg
    className={className}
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
    className="w-5 h-5"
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
