// src/pages/NoteDetail.jsx
import { useEffect, useState, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { db } from "../services/firebaseConfig";
import { doc, getDoc, updateDoc, deleteDoc } from "firebase/firestore";

import UnderstandingTestModal from "../components/UnderstandingTestModal";
import FlashcardPlayer from "../components/FlashcardPlayer";
import ProgressChart from "../components/ProgressChart";
import AccordionTest from "../components/AccordionTest";
import TeachAIModal from "../components/TeachAIModal";
import RapidFireModal from "../components/RapidFireModal";
import LearningReflectionModal from "../components/LearningReflectionModal";

import { aiQueue } from "../utils/aiQueue";
import { recordReview } from "../services/notesService";
import { generateAI } from "../services/aiService";

// --- 1. Import Joyride & Config Global ---
import Joyride, { STATUS } from "react-joyride";
import { noteDetailSteps, defaultTourOptions } from "../utils/tourData";

const genId = () =>
  Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);

export default function NoteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [note, setNote] = useState(null);
  
  // State Data untuk Edit
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [icon, setIcon] = useState("");
  const [category, setCategory] = useState(""); // 🔥 State Baru: Kategori

  const [editMode, setEditMode] = useState(false);

  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  // Modal States
  const [isTestOpen, setIsTestOpen] = useState(false);
  const [isFlashcardOpen, setIsFlashcardOpen] = useState(false);
  const [teachOpen, setTeachOpen] = useState(false);
  const [isRapidFireOpen, setIsRapidFireOpen] = useState(false);

  // STATE KHUSUS REFLEKSI
  const [isReflectionOpen, setIsReflectionOpen] = useState(false);
  const [sessionData, setSessionData] = useState(null);

  const [showAllTests, setShowAllTests] = useState(false);

  // --- 2. State Tour ---
  const [runTour, setRunTour] = useState(false);

  /* ================= FETCH NOTE ================= */
  const fetchNote = useCallback(async () => {
    const ref = doc(db, "notes", id);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      alert("Catatan tidak ditemukan.");
      navigate("/notes");
      return;
    }

    const data = snap.data();
    setNote({ id: snap.id, ...data });
    
    // Sync state lokal untuk editing
    setText(data.text || "");
    setTitle(data.title || (data.text ? data.text.split(" ").slice(0, 5).join(" ") + "..." : "Tanpa Judul"));
    setIcon(data.icon || "📝");
    setCategory(data.category || "General"); // 🔥 Load Kategori
  }, [id, navigate]);

  useEffect(() => {
    fetchNote();
  }, [fetchNote]);

  /* ================= LOGIKA TOUR ================= */
  useEffect(() => {
    if (note) {
      const hasSeen = localStorage.getItem("hasSeenNoteDetailTour");
      
      if (!hasSeen) {
        setRunTour(false);
        const timer = setTimeout(() => {
          setRunTour(true);
        }, 1000); 

        return () => clearTimeout(timer);
      }
    }
  }, [note]);

  const handleJoyrideCallback = (data) => {
    const { status } = data;
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status)) {
      setRunTour(false);
      localStorage.setItem("hasSeenNoteDetailTour", "true");
    }
  };

  /* ================= SAVE EDIT (UPDATE CATEGORY & ICON) ================= */
  const saveEdit = async () => {
    if (!title.trim()) return alert("Judul tidak boleh kosong");
    
    await updateDoc(doc(db, "notes", id), { 
      text,
      title,
      icon,     // Simpan Icon
      category  // 🔥 Simpan Kategori Baru
    });
    setEditMode(false);
    fetchNote();
  };

  const removeNote = async () => {
    if (!confirm("Hapus catatan ini?")) return;
    await deleteDoc(doc(db, "notes", id));
    navigate("/notes");
  };

  /* ================= AI SERVICES ================= */
  const generateSummary = async () => {
    try {
      setLoadingSummary(true);
      const raw = await aiQueue.enqueue(() =>
        generateAI({
          type: "summary",
          prompt: `Ringkas teks berikut secara singkat:\n\n${text}`,
        })
      );
      await updateDoc(doc(db, "notes", id), {
        summary: raw.trim() || "(Tidak dapat merangkum)",
      });
      fetchNote();
    } finally {
      setLoadingSummary(false);
    }
  };

  const generateQuiz = async (num = 5) => {
    try {
      setLoadingQuiz(true);
      const prompt = `
        Buatkan ${num} soal singkat (Q & A) dari teks berikut.
        Format JSON: { "questions": [ { "q": "...", "a": "..." } ] }
        Teks: ${text}
      `;
      const raw = await aiQueue.enqueue(() =>
        generateAI({ type: "quiz", prompt })
      );

      let parsed = null;
      try {
        parsed = JSON.parse(raw);
      } catch {
        const m = raw.match(/\{[\s\S]*\}/m);
        if (m) parsed = JSON.parse(m[0]);
      }

      if (!parsed?.questions) return;

      const quizObj = {
        id: genId(),
        createdAt: Date.now(),
        questions: parsed.questions,
      };

      const ref = doc(db, "notes", id);
      await updateDoc(ref, { quizzes: [quizObj] }); 

      fetchNote();
      setIsFlashcardOpen(true);
    } finally {
      setLoadingQuiz(false);
    }
  };

  /* ================= HANDLER ACTIVITY FINISH ================= */
  const handleActivityFinish = (data) => {
    console.log("Activity Finished, Data:", data);
    setSessionData(data);
    setIsRapidFireOpen(false);
    setTeachOpen(false);
    setTimeout(() => {
      setIsReflectionOpen(true);
    }, 500);
  };

  const handleReflectionClose = () => {
    setIsReflectionOpen(false);
    setSessionData(null); 
  };

  const handleUnderstandingSaved = async (result) => {
    const scorePct = result?.score ?? 0;
    const ref = doc(db, "notes", id);
    const snap = await getDoc(ref);
    const old = snap.data();

    const newTest = {
      id: genId(),
      createdAt: Date.now(),
      result,
    };

    const newTests = Array.isArray(old.understandingTests)
      ? [...old.understandingTests, newTest]
      : [newTest];

    const { nextReviewAt, ef, intervalDays, lastReviewedAt } =
      await recordReview({ ...old, id }, scorePct);

    await updateDoc(ref, {
      understandingTests: newTests,
      nextReviewAt,
      ef,
      intervalDays,
      lastReviewedAt,
    });

    fetchNote();
    setIsTestOpen(false); 

    handleActivityFinish({
      type: "Understanding Test",
      score: scorePct,
      mistakes: [], 
      weaknesses: result.weaknesses,
      strengths: result.strengths,
      advice: result.advice,
    });
  };

  if (!note) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-gray-500 font-medium animate-pulse backdrop-blur-sm">
        Memuat catatan...
      </div>
    );
  }

  /* ================= RENDER ================= */
  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6">
      
      {/* JOYRIDE */}
      <Joyride
        steps={noteDetailSteps}
        run={runTour}
        continuous={true}
        showSkipButton={true}
        showProgress={true}
        callback={handleJoyrideCallback}
        {...defaultTourOptions}
        spotlightPadding={5}
      />

      {/* HEADER ACTIONS */}
      <div id="header-actions" className="flex items-center justify-between mb-6">
        <Link
          to="/notes"
          className="group flex items-center justify-center w-10 h-10 rounded-full bg-white/40 backdrop-blur-md border border-white/60 text-gray-600 hover:text-gray-900 hover:bg-white/70 transition-all shadow-sm"
        >
          <svg className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </Link>

        <div className="flex gap-3">
          <button
            onClick={() => setEditMode(!editMode)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all backdrop-blur-md shadow-sm ${
              editMode
                ? "bg-indigo-100/80 border border-indigo-200 text-indigo-700"
                : "bg-white/40 border border-white/60 text-gray-700"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            {editMode ? "Batal" : "Edit"}
          </button>

          <button
            onClick={removeNote}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-white/40 backdrop-blur-md border border-red-200/60 text-red-500 hover:bg-red-50/60 hover:border-red-300/60 transition-all shadow-sm"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* HEADER TITLE, ICON, & CATEGORY (CRUD SECTION) */}
      <div className="mb-8">
        {editMode ? (
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-white/40 backdrop-blur-md p-4 rounded-3xl border border-white/60 shadow-sm animate-fade-in">
            
            {/* 1. INPUT ICON */}
            <div className="relative group">
              <input
                type="text"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                maxLength={2}
                className="w-16 h-16 text-center text-3xl bg-white/60 border border-white/50 rounded-2xl focus:ring-2 focus:ring-indigo-400/50 outline-none shadow-inner cursor-text"
                placeholder="📝"
              />
              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Ganti Ikon
              </span>
            </div>

            <div className="flex-1 w-full space-y-3">
              {/* 2. INPUT JUDUL */}
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-2xl sm:text-3xl font-bold bg-transparent border-b-2 border-indigo-200 focus:border-indigo-500 outline-none px-2 py-1 text-gray-800 placeholder-gray-400 transition-colors"
                placeholder="Judul Catatan..."
              />

              {/* 3. INPUT KATEGORI (BARU) */}
              <div className="flex items-center gap-2 px-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Kategori:
                </span>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="bg-white/50 border-b border-indigo-200 focus:border-indigo-500 outline-none px-2 py-1 text-sm text-indigo-700 font-semibold transition-colors w-full sm:w-1/2"
                  placeholder="Contoh: Biologi, Sejarah..."
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-4 sm:gap-6 px-2">
            <div className="w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center bg-gradient-to-br from-indigo-50 to-white rounded-3xl shadow-sm border border-white/60 text-4xl sm:text-5xl select-none">
              {note.icon}
            </div>
            <div className="flex-1 pt-1">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight">
                {title}
              </h1>
              <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                <span className="px-2.5 py-0.5 rounded-lg bg-white/50 border border-white/50 text-indigo-600 font-medium">
                  {note.category || "General"}
                </span>
                <span>•</span>
                <span>
                  Dibuat {new Date(note.createdAt).toLocaleDateString("id-ID")}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* TOOLBAR */}
      <div className="sticky top-[70px] z-30 mb-8">
        <div
          id="ai-toolbar"
          className="
            grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-start gap-2 sm:gap-3 
            bg-gradient-to-r from-white/60 to-white/30 backdrop-blur-xl
            border border-white/50 rounded-2xl shadow-lg
            p-3
          "
        >
          {/* --- ID TARGETS --- */}
          <ToolbarBtn
            id="btn-summary"
            label={loadingSummary ? "Loading..." : "AI Summary"}
            icon={<SparkleIcon />}
            color="purple"
            onClick={generateSummary}
            disabled={loadingSummary}
          />
          <ToolbarBtn
            id="btn-quiz"
            label={loadingQuiz ? "Loading..." : "AI Quiz"}
            icon={<QuizIcon />}
            color="blue"
            onClick={() => generateQuiz(5)}
            disabled={loadingQuiz}
          />
          <ToolbarBtn
            id="btn-test"
            label="Tes Pemahaman"
            icon={<CheckIcon />}
            color="green"
            onClick={() => setIsTestOpen(true)}
          />
          <ToolbarBtn
            id="btn-teach"
            label="Ajari AI"
            icon={<TeachIcon />}
            color="orange"
            onClick={() => setTeachOpen(true)}
          />
          <ToolbarBtn
            id="btn-rapid"
            label="Rapid Fire"
            icon={<LightningIcon />}
            color="red"
            onClick={() => setIsRapidFireOpen(true)}
            className="col-span-2 sm:col-span-1" 
          />
        </div>
      </div>

      {/* CONTENT & SUMMARY */}
      <div className="bg-gradient-to-br from-white/70 to-white/40 backdrop-blur-xl border border-white/60 rounded-3xl shadow-xl overflow-hidden mb-8">
        <div className="p-6 sm:p-8">
          {editMode ? (
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-gray-600 ml-1">Isi Catatan</label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full min-h-[400px] p-5 text-base text-gray-800 bg-white/60 border border-white/50 rounded-2xl focus:ring-2 focus:ring-indigo-400/50 outline-none resize-y leading-relaxed shadow-inner"
                placeholder="Tulis materi lengkap disini..."
              />
              <div className="flex justify-end pt-2">
                <button
                  onClick={saveEdit}
                  className="px-8 py-3 rounded-xl font-bold text-sm bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 active:scale-95 transition-all flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  Simpan Perubahan
                </button>
              </div>
            </div>
          ) : (
            <div className="prose prose-slate max-w-none prose-p:text-gray-700 prose-headings:text-gray-800 prose-a:text-indigo-600">
              <p className="whitespace-pre-wrap text-base leading-relaxed">
                {note.text}
              </p>
            </div>
          )}
        </div>

        {!editMode && note.summary && (
          <div id="ai-summary" className="border-t border-white/30 bg-white/20 p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-3 text-purple-800 font-semibold">
              <SparkleIcon className="w-5 h-5" />
              <h4 className="text-sm uppercase tracking-wide">Ringkasan AI</h4>
            </div>
            <div className="text-gray-700 text-sm leading-relaxed bg-white/40 p-5 rounded-2xl border border-white/50 shadow-sm">
              {note.summary}
            </div>
          </div>
        )}
      </div>

      {/* STATS & HISTORY */}
      {!editMode && (
        <div className="mt-8 space-y-8">
          <div id="progress-section" className="bg-gradient-to-br from-white/70 to-white/40 backdrop-blur-xl border border-white/60 rounded-3xl shadow-lg p-6 sm:p-8">
            <h3 className="text-lg font-bold text-gray-800 mb-6">
              Grafik Perkembangan
            </h3>
            <ProgressChart tests={note.understandingTests} note={note} />
          </div>

          {Array.isArray(note.understandingTests) &&
            note.understandingTests.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4 px-2">
                  <h3 className="text-lg font-bold text-gray-800">
                    Riwayat Tes
                  </h3>
                  {note.understandingTests.length > 3 && (
                    <button
                      onClick={() => setShowAllTests(true)}
                      className="text-sm font-semibold text-indigo-700 hover:underline"
                    >
                      Lihat Semua
                    </button>
                  )}
                </div>
                <div className="space-y-4">
                  {note.understandingTests
                    .slice()
                    .reverse()
                    .slice(0, 3)
                    .map((t) => (
                      <div
                        key={t.id}
                        className="rounded-2xl overflow-hidden shadow-sm border border-white/50"
                      >
                        <AccordionTest test={t} noteId={id} />
                      </div>
                    ))}
                </div>
              </div>
            )}
        </div>
      )}

      {/* --- MODALS (Code Tidak Berubah) --- */}
      {isTestOpen && <UnderstandingTestModal open onClose={() => setIsTestOpen(false)} noteText={note.text} noteId={id} onSaved={handleUnderstandingSaved} />}
      {isFlashcardOpen && note.quizzes?.length > 0 && <FlashcardPlayer quiz={note.quizzes[note.quizzes.length - 1]} onExit={() => setIsFlashcardOpen(false)} />}
      {teachOpen && <TeachAIModal open onClose={() => setTeachOpen(false)} noteText={note.text} onFinish={handleActivityFinish} />}
      {isRapidFireOpen && <RapidFireModal open onClose={() => setIsRapidFireOpen(false)} noteText={note.text} onFinish={handleActivityFinish} />}
      {isReflectionOpen && <LearningReflectionModal open onClose={handleReflectionClose} activityData={sessionData} noteId={id} onSaved={() => console.log("Refleksi tersimpan!")} />}
      
      {showAllTests && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-md flex items-center justify-center z-50 p-4 transition-all">
          <div className="w-full max-w-2xl max-h-[85vh] flex flex-col bg-gradient-to-b from-white/80 to-white/60 backdrop-blur-2xl border border-white/60 rounded-3xl shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-white/40 flex justify-between items-center bg-white/20">
              <h3 className="font-bold text-gray-800">Semua Riwayat Tes</h3>
              <button onClick={() => setShowAllTests(false)} className="p-2 rounded-full hover:bg-white/50 text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4 bg-white/10 flex-1 custom-scrollbar">
              {note.understandingTests.slice().reverse().map((t) => (
                  <div key={t.id} className="rounded-2xl overflow-hidden shadow-sm border border-white/50 bg-white/40">
                    <AccordionTest test={t} noteId={id} />
                  </div>
                ))}
            </div>
            <div className="p-5 border-t border-white/40 bg-white/20">
              <button onClick={() => setShowAllTests(false)} className="w-full py-3 text-sm font-semibold text-gray-700 bg-white/50 hover:bg-white/80 rounded-2xl border border-white/50 transition shadow-sm">Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= UI HELPERS ================= */

function ToolbarBtn({ id, label, color, onClick, icon, disabled, className = "" }) {
  const styles = {
    purple: "bg-purple-50/50 border-purple-200/60 text-purple-800 hover:bg-purple-100/70",
    blue: "bg-blue-50/50 border-blue-200/60 text-blue-800 hover:bg-blue-100/70",
    green: "bg-green-50/50 border-green-200/60 text-green-800 hover:bg-green-100/70",
    orange: "bg-orange-50/50 border-orange-200/60 text-orange-800 hover:bg-orange-100/70",
    red: "bg-red-50/50 border-red-200/60 text-red-800 hover:bg-red-100/70",
    default: "bg-white/40 border-white/60 text-gray-700 hover:bg-white/70",
  };

  return (
    <button
      id={id}
      onClick={onClick}
      disabled={disabled}
      className={`
        flex items-center justify-center gap-2 px-3 py-2.5 
        rounded-xl border backdrop-blur-sm
        text-xs sm:text-sm font-semibold whitespace-nowrap
        w-full sm:w-auto
        transition-all active:scale-95 shadow-sm hover:shadow-md
        ${disabled ? "opacity-50 cursor-not-allowed grayscale bg-gray-100/30" : styles[color] || styles.default}
        ${className} 
      `}
    >
      {icon && <span className="w-4 h-4">{icon}</span>}
      {label}
    </button>
  );
}

const SparkleIcon = ({ className = "w-4 h-4" }) => (<svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>);
const QuizIcon = () => (<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>);
const CheckIcon = () => (<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>);
const TeachIcon = () => (<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>);
const LightningIcon = () => (<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>);