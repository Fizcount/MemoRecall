// src/pages/Home.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { db, auth } from "../services/firebaseConfig";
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
  const [notes, setNotes] = useState([]);
  const [quote, setQuote] = useState("");
  const [openAdd, setOpenAdd] = useState(false);
  const navigate = useNavigate();

  const quotes = [
    "Belajar bukan tentang cepat, tetapi tentang konsisten.",
    "Satu halaman per hari lebih baik daripada tidak sama sekali.",
    "Tidak apa-apa lupa, yang penting mau mengulang.",
    "Ilmu itu tumbuh ketika dibagikan.",
    "Fokus pada proses, bukan hasil.",
    "Belajar sebentar setiap hari lebih efektif daripada belajar lama sekali.",
    "Kemajuan kecil tetap kemajuan.",
    "Pahami, bukan sekadar menghafal.",
    "Mulai adalah langkah paling sulit—tetapi kamu sudah mulai.",
    "Belajar membuatmu lebih kuat setiap hari.",
  ];

  /* ================= FETCH NOTES ================= */
  const fetchNotes = useCallback(async () => {
    if (!auth.currentUser) return;

    try {
      const notesRef = collection(db, "notes");
      const qUser = query(notesRef, where("owner", "==", auth.currentUser.uid));

      const snap = await getDocs(qUser);
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

      data.sort(
        (a, b) =>
          (b.lastOpenedAt ?? b.createdAt ?? 0) -
          (a.lastOpenedAt ?? a.createdAt ?? 0)
      );

      setNotes(data);
    } catch (err) {
      console.error("HOME FETCH ERROR:", err);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  /* ================= OPEN ADD NOTE LISTENER ================= */
  useEffect(() => {
    const handler = () => setOpenAdd(true);
    window.addEventListener("open-add-note", handler);
    return () => window.removeEventListener("open-add-note", handler);
  }, []);

  /* ================= DAILY QUOTE ================= */
  useEffect(() => {
    const today = new Date().toDateString();
    const savedDate = localStorage.getItem("dailyQuoteDate");

    if (savedDate === today) {
      const saved = localStorage.getItem("dailyQuote");
      if (saved) {
        setQuote(saved);
        return;
      }
    }

    const r = quotes[Math.floor(Math.random() * quotes.length)];
    setQuote(r);
    localStorage.setItem("dailyQuoteDate", today);
    localStorage.setItem("dailyQuote", r);
  }, []);

  /* ================= STATS ================= */
  const stats = useMemo(() => {
    const total = notes.length;
    const studied = notes.filter(
      (n) =>
        Array.isArray(n.understandingTests) && n.understandingTests.length > 0
    ).length;

    const quizzes = notes.reduce(
      (sum, n) => sum + (Array.isArray(n.quizzes) ? n.quizzes.length : 0),
      0
    );

    const progress = total ? Math.round((studied / total) * 100) : 0;

    return { total, studied, quizzes, progress };
  }, [notes]);

  /* ================= ACTIVITY ================= */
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
            payload: t.result,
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
            payload: q.questions,
          })
        );
      }
    });

    events.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    return events;
  }, [notes]);

  const lastOpened = useMemo(() => notes[0] || null, [notes]);

  const handleResume = async (noteId) => {
    try {
      await updateDoc(doc(db, "notes", noteId), { lastOpenedAt: Date.now() });
    } catch (err) {
      console.error("Failed to update lastOpenedAt:", err);
    }
    navigate(`/note/${noteId}`);
  };

  /* ================= RENDER ================= */
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="relative max-w-6xl mx-auto px-4 py-4 sm:p-6">
        {/* ================= HERO ================= */}
        <div className="rounded-2xl sm:rounded-3xl p-4 sm:p-8 mb-6 sm:mb-8 bg-white/40 backdrop-blur-2xl border border-white/30 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900">
                Dashboard
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Ringkasan aktivitas & progres belajarmu.
              </p>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("open-add-note"))
                }
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 transition shadow"
              >
                + Tambah Catatan
              </button>

              <Link
                to="/notes"
                className="px-4 py-2 rounded-xl bg-white/70 border border-white/30 backdrop-blur text-gray-800 hover:bg-white/80 transition text-center"
              >
                Semua Catatan
              </Link>
            </div>
          </div>

          {/* QUOTE + QUICK RESUME */}
          <div className="mt-4 sm:mt-6 grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
            <div className="md:col-span-2">
              <div className="p-4 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/30 shadow-inner">
                <p className="text-gray-700 italic">“{quote}”</p>
              </div>
            </div>

            <div>
              <div className="p-4 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/30 shadow-inner">
                <div className="text-xs text-gray-500">Quick Resume</div>
                {lastOpened ? (
                  <>
                    <div className="mt-2 text-sm font-medium text-gray-800 line-clamp-2">
                      {lastOpened.text}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => handleResume(lastOpened.id)}
                        className="px-3 py-1.5 bg-indigo-600 text-white rounded-md text-sm"
                      >
                        Lanjutkan
                      </button>
                      <Link
                        to={`/note/${lastOpened.id}`}
                        className="px-3 py-1.5 bg-gray-100 rounded-md text-sm"
                      >
                        Buka
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="mt-2 text-sm text-gray-500">
                    Belum ada catatan dibuka.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ================= STATS + TIMELINE ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* STATS */}
          <div>
            <div className="p-4 sm:p-6 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/30 shadow">
              <h3 className="text-sm font-medium text-gray-700">Quick Stats</h3>

              <div className="mt-4 space-y-3">
                <Stat label="Total Notes" value={stats.total} />
                <Stat label="Tests Done" value={stats.studied} />
                <Stat label="Quizzes" value={stats.quizzes} />
              </div>

              <div className="mt-6 flex items-center gap-4">
                <ProgressRing percentage={stats.progress} />
                <div>
                  <div className="text-sm font-semibold text-gray-900">
                    {stats.progress}%
                  </div>
                  <div className="text-xs text-gray-500">Notes studied</div>
                </div>
              </div>
            </div>
          </div>

          {/* TIMELINE */}
          <div className="lg:col-span-2">
            <div className="p-4 sm:p-6 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/30 shadow">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-700">
                  Activity Timeline
                </h3>
                <div className="text-xs text-gray-500">Terbaru</div>
              </div>

              <div className="mt-4 space-y-3 max-h-[60vh] sm:max-h-[48vh] overflow-y-auto pr-2">
                {activity.length === 0 ? (
                  <div className="text-sm text-gray-500 py-6 text-center">
                    Belum ada aktivitas.
                  </div>
                ) : (
                  activity
                    .slice(0, 12)
                    .map((ev) => (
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

        <div className="mt-6 text-xs text-gray-500">
          Tip: gunakan tombol "Tes Pemahaman" di halaman detail catatan.
        </div>
      </div>

      {/* ADD NOTE MODAL */}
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

/* ================= SMALL COMPONENTS ================= */
function Stat({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-sm font-semibold text-gray-900">{value}</div>
    </div>
  );
}

function ProgressRing({ percentage = 0 }) {
  const size = 80;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <svg width={size} height={size}>
      <circle
        r={radius}
        cx={size / 2}
        cy={size / 2}
        fill="transparent"
        stroke="rgba(0,0,0,0.06)"
        strokeWidth={stroke}
      />
      <circle
        r={radius}
        cx={size / 2}
        cy={size / 2}
        fill="transparent"
        stroke="#6366f1"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

function ActivityEvent({ event, onOpen }) {
  return (
    <div
      onClick={() => onOpen(event.noteId)}
      className="p-3 rounded-lg bg-white/50 border border-white/20 flex gap-3 hover:shadow transition cursor-pointer"
    >
      <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-semibold">
        {event.type === "test" ? "T" : "Q"}
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium text-gray-800 line-clamp-2">
          {event.type === "test" ? "Tes Pemahaman" : "Quiz dibuat"}
        </div>
        <div className="text-xs text-gray-500">
          {event.createdAt ? new Date(event.createdAt).toLocaleString() : "—"}
        </div>
      </div>
    </div>
  );
}
