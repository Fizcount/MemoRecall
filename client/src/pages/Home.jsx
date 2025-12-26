// src/pages/Home.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { db } from "../services/firebaseConfig";
import { useAuth } from "../context/useAuth";
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  query,
  where,
} from "firebase/firestore";
import AddNoteModal from "../components/AddNoteModal";

export default function Home() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [openAdd, setOpenAdd] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  /* ================= FETCH NOTES ================= */
  const fetchNotes = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      const notesRef = collection(db, "notes");
      const qUser = query(notesRef, where("owner", "==", user.uid));
      const snap = await getDocs(qUser);

      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

      // Sort: Prioritaskan yang perlu direview, lalu yang terakhir dibuka
      data.sort((a, b) => {
        // Cek deadline review
        const aDue = a.nextReviewAt && a.nextReviewAt <= Date.now();
        const bDue = b.nextReviewAt && b.nextReviewAt <= Date.now();

        if (aDue && !bDue) return -1;
        if (!aDue && bDue) return 1;

        // Fallback ke lastOpened / createdAt
        return (
          (b.lastOpenedAt ?? b.createdAt ?? 0) -
          (a.lastOpenedAt ?? a.createdAt ?? 0)
        );
      });

      setNotes(data);
    } catch (err) {
      console.error("HOME FETCH ERROR:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  /* ================= LISTENERS ================= */
  useEffect(() => {
    const handler = () => setOpenAdd(true);
    window.addEventListener("open-add-note", handler);
    return () => window.removeEventListener("open-add-note", handler);
  }, []);

  /* ================= STATS & LOGIC ================= */
  const stats = useMemo(() => {
    const total = notes.length;
    const studied = notes.filter(
      (n) =>
        Array.isArray(n.understandingTests) && n.understandingTests.length > 0
    ).length;
    const needReview = notes.filter(
      (n) => n.nextReviewAt && n.nextReviewAt <= Date.now()
    ).length;
    const progress = total ? Math.round((studied / total) * 100) : 0;

    // Total kuis (overwrite mode = 1 per note max)
    const quizzes = notes.filter(
      (n) => n.quizzes && n.quizzes.length > 0
    ).length;

    return { total, studied, needReview, quizzes, progress };
  }, [notes]);

  const activity = useMemo(() => {
    const events = [];
    notes.forEach((n) => {
      if (Array.isArray(n.understandingTests)) {
        n.understandingTests.forEach((t) =>
          events.push({
            id: t.id || `${n.id}-ut-${t.createdAt}`,
            type: "test",
            noteId: n.id,
            createdAt: t.createdAt,
            noteTitle: n.text ? n.text.substring(0, 30) : "Catatan",
          })
        );
      }
      if (Array.isArray(n.quizzes)) {
        n.quizzes.forEach((q) =>
          events.push({
            id: q.id || `${n.id}-q-${q.createdAt}`,
            type: "quiz",
            noteId: n.id,
            createdAt: q.createdAt,
            noteTitle: n.text ? n.text.substring(0, 30) : "Catatan",
          })
        );
      }
    });
    events.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    return events;
  }, [notes]);

  // LOGIKA SHORTCUT: Prioritas Review > Last Opened
  const noteToReview = notes.find(
    (n) => n.nextReviewAt && n.nextReviewAt <= Date.now()
  );
  const lastOpened = notes.find(
    (n) => !n.nextReviewAt || n.nextReviewAt > Date.now()
  ); // Fallback note

  // Tentukan kartu mana yang ditampilkan di shortcut
  const shortcutNote = noteToReview || lastOpened || notes[0];
  const isReviewMode = !!noteToReview; // Boolean: Apakah ini mode review?

  const handleResume = async (noteId) => {
    try {
      await updateDoc(doc(db, "notes", noteId), { lastOpenedAt: Date.now() });
    } catch (err) {
      console.error("Update failed:", err);
    }
    navigate(`/note/${noteId}`);
  };

  /* ================= HELPERS ================= */
  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 11) return "Selamat Pagi";
    if (hours < 15) return "Selamat Siang";
    if (hours < 18) return "Selamat Sore";
    return "Selamat Malam";
  };

  const todayDate = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  /* ================= RENDER ================= */
  return (
    <div className="relative overflow-hidden min-h-[80vh]">
      <div className="relative max-w-6xl mx-auto px-4 py-6 sm:px-6">
        {/* ================= HERO SECTION ================= */}
        <div
          className="
          relative rounded-3xl p-6 sm:p-8 mb-8
          bg-gradient-to-br from-indigo-600 to-purple-700 
          border border-white/20 shadow-xl
          overflow-hidden text-white
        "
        >
          <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-white/10 blur-3xl rounded-full pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-64 h-64 bg-purple-500/20 blur-3xl rounded-full pointer-events-none"></div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            {/* LEFT: GREETING */}
            <div className="space-y-2 max-w-lg">
              <div className="flex items-center gap-2 text-indigo-200 text-[10px] sm:text-xs font-bold uppercase tracking-wider">
                <CalendarIcon className="w-3 h-3 sm:w-4 sm:h-4 opacity-80" />
                {todayDate}
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight tracking-tight text-white">
                {getGreeting()}, <br />
                <span className="text-white opacity-90">
                  {user?.displayName?.split(" ")[0] || "Learner"}
                </span>
                .
              </h1>

              <p className="text-white/80 text-xs sm:text-sm leading-relaxed mt-1 max-w-sm">
                {stats.needReview > 0
                  ? `Penting: Kamu memiliki ${stats.needReview} catatan yang perlu di-review ulang sekarang!`
                  : "Semua materi aman terkendali. Siap menambah pengetahuan baru?"}
              </p>
            </div>

            {/* RIGHT: SMART SHORTCUT CARD */}
            <div
              className="
              flex flex-col gap-3 
              bg-white/10 backdrop-blur-md border border-white/20 
              p-4 rounded-xl w-full md:w-auto md:min-w-[300px]
              shadow-lg mt-4 md:mt-0
            "
            >
              {/* Header Kartu */}
              <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-1">
                <span className="text-[10px] text-indigo-100 font-medium uppercase tracking-wide">
                  {isReviewMode ? "Prioritas Belajar" : "Jalan Pintas"}
                </span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    isReviewMode ? "bg-orange-400 animate-ping" : "bg-green-400"
                  } shadow-[0_0_8px_rgba(255,255,255,0.5)]`}
                ></span>
              </div>

              {loading ? (
                <div className="text-xs text-indigo-200 italic py-2 animate-pulse">
                  Memuat data...
                </div>
              ) : shortcutNote ? (
                <button
                  onClick={() => handleResume(shortcutNote.id)}
                  className={`
                    group w-full flex items-center justify-between
                    px-3 py-3 rounded-xl shadow-lg transition-all active:scale-95
                    ${
                      isReviewMode
                        ? "bg-orange-50 text-orange-900 border border-orange-100 hover:bg-orange-100"
                        : "bg-white text-indigo-900 hover:bg-indigo-50"
                    }
                  `}
                >
                  <div className="flex flex-col items-start truncate pr-2">
                    <span
                      className={`text-[9px] font-bold uppercase mb-0.5 ${
                        isReviewMode ? "text-orange-600" : "text-indigo-400"
                      }`}
                    >
                      {isReviewMode ? "Waktunya Review!" : "Terakhir Dibuka"}
                    </span>
                    <span className="truncate w-full text-left text-sm font-bold">
                      {shortcutNote.text.substring(0, 25) || "Catatan"}...
                    </span>
                  </div>
                  <div
                    className={`
                    w-8 h-8 rounded-full flex items-center justify-center transition flex-shrink-0
                    ${
                      isReviewMode
                        ? "bg-orange-200 group-hover:bg-orange-300 text-orange-700"
                        : "bg-indigo-100 group-hover:bg-indigo-200 text-indigo-700"
                    }
                  `}
                  >
                    {isReviewMode ? (
                      <BrainIcon className="w-4 h-4" />
                    ) : (
                      <PlayIcon className="w-4 h-4" />
                    )}
                  </div>
                </button>
              ) : (
                <div className="text-xs text-indigo-200 italic py-1">
                  Belum ada catatan.
                </div>
              )}

              <button
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("open-add-note"))
                }
                className="
                  w-full flex items-center justify-center gap-2
                  bg-indigo-900/40 hover:bg-indigo-900/60 border border-indigo-300/30
                  px-3 py-2.5 rounded-lg
                  text-xs sm:text-sm font-medium text-white
                  transition-all active:scale-95
                "
              >
                <PlusIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Buat Catatan
                Baru
              </button>
            </div>
          </div>
        </div>

        {/* ================= STATS + TIMELINE GRID ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* STATS CARD */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white/60 backdrop-blur-xl border border-white/50 shadow-lg flex flex-col justify-between h-full">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4 sm:mb-6">
                Statistik Belajar
              </h3>
              {loading ? (
                <div className="space-y-3 animate-pulse">
                  <div className="h-8 bg-gray-200/50 rounded-xl"></div>
                  <div className="h-8 bg-gray-200/50 rounded-xl"></div>
                  <div className="h-8 bg-gray-200/50 rounded-xl"></div>
                </div>
              ) : (
                <div className="space-y-3">
                  <StatRow
                    icon={<DocIcon />}
                    label="Total Catatan"
                    value={stats.total}
                  />
                  <StatRow
                    icon={<CheckCircleIcon />}
                    label="Tes Selesai"
                    value={stats.studied}
                  />

                  {/* Highlight jika ada review */}
                  <div
                    className={`${stats.needReview > 0 ? "animate-pulse" : ""}`}
                  >
                    <StatRow
                      icon={
                        <ClockAlertIcon
                          className={
                            stats.needReview > 0 ? "text-orange-500" : ""
                          }
                        />
                      }
                      label="Perlu Review"
                      value={stats.needReview}
                      textColor={
                        stats.needReview > 0
                          ? "text-orange-600"
                          : "text-gray-900"
                      }
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-gray-200/50 flex items-center gap-4 sm:gap-5">
              <div className="relative flex-shrink-0">
                <ProgressRing percentage={stats.progress} />
                <div className="absolute inset-0 flex items-center justify-center text-[10px] sm:text-xs font-bold text-indigo-600">
                  {stats.progress}%
                </div>
              </div>
              <div>
                <div className="text-sm font-bold text-gray-900">
                  Progress Total
                </div>
                <div className="text-[10px] sm:text-xs text-gray-500 mt-0.5">
                  Catatan yang dipelajari
                </div>
              </div>
            </div>
          </div>

          {/* TIMELINE CARD */}
          <div className="lg:col-span-2">
            <div className="h-full p-5 sm:p-6 rounded-3xl bg-white/60 backdrop-blur-xl border border-white/50 shadow-lg">
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <h3 className="text-base sm:text-lg font-bold text-gray-800">
                  Aktivitas Terbaru
                </h3>
                <span className="text-[10px] sm:text-xs font-medium px-2 py-1 bg-white/60 rounded-lg text-gray-500 border border-white/60 shadow-sm">
                  Real-time
                </span>
              </div>

              <div
                className="space-y-3 max-h-[320px] overflow-y-auto pr-1 sm:pr-2 custom-scrollbar"
                style={{
                  scrollbarWidth: "thin",
                  scrollbarColor: "#CBD5E1 transparent",
                }}
              >
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center opacity-60">
                    <p className="text-xs sm:text-sm text-gray-500 animate-pulse">
                      Sedang memuat data...
                    </p>
                  </div>
                ) : activity.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 sm:py-12 text-center opacity-60">
                    <div className="p-3 sm:p-4 bg-white/50 rounded-full mb-2 sm:mb-3 shadow-sm">
                      <InboxIcon className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" />
                    </div>
                    <p className="text-xs sm:text-sm text-gray-500 font-medium">
                      Belum ada aktivitas terekam.
                    </p>
                  </div>
                ) : (
                  activity.map((ev) => (
                    <ActivityEvent
                      key={ev.id}
                      event={ev}
                      onOpen={() => navigate(`/note/${ev.noteId}`)}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <AddNoteModal
        open={openAdd}
        onClose={() => {
          setOpenAdd(false);
          setTimeout(fetchNotes, 400);
        }}
        fetchNotes={fetchNotes}
      />
    </div>
  );
}

/* ================= COMPONENT HELPERS ================= */

function StatRow({ icon, label, value, textColor = "text-gray-900" }) {
  return (
    <div className="flex items-center justify-between p-2.5 sm:p-3 rounded-2xl hover:bg-white/50 transition-colors group cursor-default border border-transparent hover:border-white/40">
      <div className="flex items-center gap-3">
        <span className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center bg-white rounded-xl shadow-sm text-gray-500 group-hover:text-indigo-600 transition-colors border border-gray-100">
          {icon}
        </span>
        <span className="text-xs sm:text-sm text-gray-600 font-medium">
          {label}
        </span>
      </div>
      <span className={`text-base sm:text-lg font-bold ${textColor}`}>
        {value}
      </span>
    </div>
  );
}

function ProgressRing({ percentage = 0 }) {
  const size = 56;
  const stroke = 5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          r={radius}
          cx={size / 2}
          cy={size / 2}
          fill="transparent"
          stroke="#e2e8f0"
          strokeWidth={stroke}
          className="opacity-50"
        />
        <circle
          r={radius}
          cx={size / 2}
          cy={size / 2}
          fill="transparent"
          stroke="#4f46e5"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
    </div>
  );
}

function ActivityEvent({ event, onOpen }) {
  const isTest = event.type === "test";
  return (
    <div
      onClick={() => onOpen(event.noteId)}
      className="group cursor-pointer flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-2xl bg-white/40 border border-white/60 hover:bg-white/80 hover:scale-[1.01] hover:shadow-md hover:border-indigo-100 transition-all duration-200"
    >
      <div
        className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shadow-sm border border-white/60 flex-shrink-0 ${
          isTest ? "bg-green-100 text-green-600" : "bg-blue-100 text-blue-600"
        }`}
      >
        {isTest ? (
          <CheckCircleIcon className="w-4 h-4 sm:w-5 sm:h-5" />
        ) : (
          <ZapIcon className="w-4 h-4 sm:w-5 sm:h-5" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs sm:text-sm font-bold text-gray-800 truncate group-hover:text-indigo-700 transition-colors">
          {event.noteTitle || "Catatan Tanpa Judul"}
        </div>
        <div className="text-[10px] sm:text-xs text-gray-500 font-medium mt-0.5 truncate">
          {isTest ? "Menyelesaikan Tes Pemahaman" : "Update Quiz AI"}
        </div>
      </div>
      <div className="text-[9px] sm:text-[10px] text-gray-500 font-medium bg-white/60 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-lg border border-white/50 whitespace-nowrap">
        {formatTanggalPendeK(event.createdAt)}
      </div>
    </div>
  );
}

function formatTanggalPendeK(timestamp) {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  return (
    date.toLocaleDateString("id-ID", { day: "numeric", month: "short" }) +
    ", " +
    date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
  );
}

/* ================= ICONS (SVG) ================= */
const PlusIcon = ({ className = "w-5 h-5" }) => (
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
      d="M12 4v16m8-8H4"
    />
  </svg>
);
const PlayIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M8 5v14l11-7z" />
  </svg>
);
const BrainIcon = ({ className = "w-4 h-4" }) => (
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
      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3M3.343 15.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
    />
  </svg>
);
const CalendarIcon = ({ className = "w-4 h-4" }) => (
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
      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
    />
  </svg>
);
const DocIcon = ({ className = "w-4 h-4" }) => (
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
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
);
const CheckCircleIcon = ({ className = "w-4 h-4" }) => (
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
      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);
const ZapIcon = ({ className = "w-4 h-4" }) => (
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
      d="M13 10V3L4 14h7v7l9-11h-7z"
    />
  </svg>
);
const ClockAlertIcon = ({ className = "w-4 h-4" }) => (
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
      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);
const InboxIcon = ({ className = "w-6 h-6" }) => (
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
      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
    />
  </svg>
);
