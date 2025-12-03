// src/pages/Home.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { db } from "../services/firebaseConfig";
import { collection, getDocs, updateDoc, doc } from "firebase/firestore";

/**
 * Home Premium (Firebase-backed)
 * - fetch notes dari Firestore
 * - progress ring berdasarkan jumlah notes yang punya understandingTests
 * - activity timeline dari understandingTests & quizzes
 * - quick-resume pada note dengan lastOpenedAt paling baru
 * - animated bubble background with parallax on scroll
 */

export default function Home() {
  const [notes, setNotes] = useState([]);
  const [quote, setQuote] = useState("");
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

  // fetch notes
  const fetchNotes = useCallback(async () => {
    try {
      const snap = await getDocs(collection(db, "notes"));
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      // normalize: ensure number fields
      data.forEach((n) => {
        if (n.createdAt && typeof n.createdAt !== "number") {
          // sometimes createdAt might be firebase.Timestamp (if that happens, you need conversion)
          // but we only handle number or undefined here
        }
      });
      // sort by lastOpenedAt or createdAt desc
      data.sort(
        (a, b) =>
          (b.lastOpenedAt ?? b.createdAt ?? 0) -
          (a.lastOpenedAt ?? a.createdAt ?? 0)
      );
      setNotes(data);
    } catch {
      // ignore for now
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // daily quote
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

  // derived stats
  const stats = useMemo(() => {
    const total = notes.length;
    const studied = notes.filter(
      (n) =>
        Array.isArray(n.understandingTests) && n.understandingTests.length > 0
    ).length;
    const quizzes = notes.reduce(
      (s, n) => s + (Array.isArray(n.quizzes) ? n.quizzes.length : 0),
      0
    );
    const progress = total === 0 ? 0 : Math.round((studied / total) * 100);
    return { total, studied, quizzes, progress };
  }, [notes]);

  // activity timeline: collect events from understandingTests and quizzes
  const activity = useMemo(() => {
    const events = [];

    notes.forEach((n) => {
      if (Array.isArray(n.understandingTests)) {
        n.understandingTests.forEach((t) => {
          events.push({
            id: t.id || `${n.id}-ut-${t.createdAt ?? Math.random()}`,
            type: "test",
            noteId: n.id,
            noteText: n.text,
            createdAt: t.createdAt ?? 0,
            payload: t.result ?? null,
          });
        });
      }

      if (Array.isArray(n.quizzes)) {
        n.quizzes.forEach((q) => {
          events.push({
            id: q.id || `${n.id}-q-${q.createdAt ?? Math.random()}`,
            type: "quiz",
            noteId: n.id,
            noteText: n.text,
            createdAt: q.createdAt ?? 0,
            payload: q.questions ?? null,
          });
        });
      }
    });

    // sort desc
    events.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    return events;
  }, [notes]);

  // quick resume note (lastOpenedAt or most recent created)
  const lastOpened = useMemo(() => {
    if (!notes.length) return null;
    return notes[0]; // because we sorted earlier by lastOpenedAt/createdAt desc
  }, [notes]);

  // quick resume action: update lastOpenedAt and navigate
  const handleResume = async (noteId) => {
    try {
      await updateDoc(doc(db, "notes", noteId), { lastOpenedAt: Date.now() });
    } catch {
      // ignore
    } finally {
      navigate(`/note/${noteId}`);
    }
  };

  // scroll parallax for bubbles
  useEffect(() => {
    const handler = () => {
      const y = window.scrollY || window.pageYOffset;
      // set css var used by bubble background
      document.documentElement.style.setProperty("--scroll-y", `${y}px`);
    };
    window.addEventListener("scroll", handler, { passive: true });
    handler();
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Animated Background */}
      <BackgroundBubbles />

      <div className="relative max-w-6xl mx-auto p-6">
        {/* HERO */}
        <div className="rounded-3xl p-8 mb-8 bg-white/40 backdrop-blur-2xl border border-white/30 shadow-[0_10px_40px_rgba(0,0,0,0.06)]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold text-gray-900">
                Dashboard
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Ringkasan aktivitas & progres belajarmu.
              </p>
            </div>

            <div className="flex items-center gap-3">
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
                className="px-4 py-2 rounded-xl bg-white/70 border border-white/30 backdrop-blur text-gray-800 hover:bg-white/80 transition"
              >
                Semua Catatan
              </Link>
            </div>
          </div>

          {/* quote + quick resume */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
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
                        onClick={async () => {
                          try {
                            await updateDoc(doc(db, "notes", lastOpened.id), {
                              lastOpenedAt: Date.now(),
                            });
                          } catch {
                            // ignore error
                          }
                        }}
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

        {/* GRID: Stats + Progress + Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* STATS / PROGRESS */}
          <div className="col-span-1">
            <div className="p-6 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/30 shadow">
              <h3 className="text-sm font-medium text-gray-700">Quick Stats</h3>

              <div className="mt-4 space-y-3">
                <Stat label="Total Notes" value={stats.total} />
                <Stat label="Tests Done" value={stats.studied} />
                <Stat label="Quizzes" value={stats.quizzes} />
              </div>

              <div className="mt-6">
                <div className="text-xs text-gray-500 mb-2">
                  Overall Progress
                </div>
                <div className="flex items-center gap-4">
                  <ProgressRing
                    percentage={stats.progress}
                    size={80}
                    stroke={8}
                  />
                  <div>
                    <div className="text-sm font-semibold text-gray-900">
                      {stats.progress}%
                    </div>
                    <div className="text-xs text-gray-500">Notes studied</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ACTIVITY TIMELINE */}
          <div className="col-span-2">
            <div className="p-6 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/30 shadow">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-700">
                  Activity Timeline
                </h3>
                <div className="text-xs text-gray-500">Terbaru</div>
              </div>

              <div className="mt-4 space-y-3 max-h-[48vh] overflow-y-auto pr-2">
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

        {/* footer small hint */}
        <div className="mt-8 text-xs text-gray-500">
          Tip: gunakan tombol "Tes Pemahaman" di halaman detail catatan untuk
          merekam hasil latihan & meningkatkan progres.
        </div>
      </div>
    </div>
  );
}

/* ---------------------------
   Background Bubbles Component
   --------------------------- */
function BackgroundBubbles() {
  // use CSS variables that update with scrollY
  return (
    <div className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute inset-0 overflow-hidden">
        {/* large soft gradient */}
        <div
          className="absolute -top-40 -left-40 w-[900px] h-[900px] rounded-full opacity-30 blur-3xl"
          style={{
            background:
              "radial-gradient(circle at 30% 30%, rgba(79,70,229,0.35), transparent 20%), radial-gradient(circle at 70% 70%, rgba(236,72,153,0.22), transparent 20%)",
            transform: `translateY(calc(var(--scroll-y, 0) * 0.02))`,
          }}
        />
        {/* floating small bubbles */}
        <div
          className="absolute w-40 h-40 rounded-full opacity-20 bg-indigo-200 -right-10 -top-20 blur-2xl animate-float-slow"
          style={{ transform: `translateY(calc(var(--scroll-y, 0) * 0.03))` }}
        />
        <div
          className="absolute w-28 h-28 rounded-full opacity-18 bg-pink-200 left-10 top-40 blur-2xl animate-float"
          style={{ transform: `translateY(calc(var(--scroll-y, 0) * -0.02))` }}
        />
        <div
          className="absolute w-32 h-32 rounded-full opacity-18 bg-yellow-200 left-1/4 -bottom-10 blur-3xl animate-float-slower"
          style={{ transform: `translateY(calc(var(--scroll-y, 0) * 0.01))` }}
        />
      </div>

      <style>{`
        @keyframes float {
          0% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
          100% { transform: translateY(0); }
        }
        @keyframes float-slow {
          0% { transform: translateY(0); }
          50% { transform: translateY(-18px); }
          100% { transform: translateY(0); }
        }
        @keyframes float-slower {
          0% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
          100% { transform: translateY(0); }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-float-slow { animation: float-slow 9s ease-in-out infinite; }
        .animate-float-slower { animation: float-slower 12s ease-in-out infinite; }
      `}</style>
    </div>
  );
}

/* ---------------------------
   Small Presentational
   --------------------------- */
function Stat({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-sm font-semibold text-gray-900">{value}</div>
    </div>
  );
}

/* Progress ring (SVG) */
function ProgressRing({ percentage = 0, size = 80, stroke = 8 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;
  return (
    <svg width={size} height={size} className="block">
      <defs>
        <linearGradient id="g1" x1="0" x2="1">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      <g transform={`translate(${size / 2}, ${size / 2})`}>
        <circle
          r={radius}
          fill="transparent"
          stroke="rgba(0,0,0,0.06)"
          strokeWidth={stroke}
        />
        <circle
          r={radius}
          fill="transparent"
          stroke="url(#g1)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 600ms ease" }}
          transform="rotate(-90)"
        />
      </g>
    </svg>
  );
}

/* Activity event row */
function ActivityEvent({ event, onOpen }) {
  const timeLabel = event.createdAt
    ? new Date(event.createdAt).toLocaleString()
    : "—";
  return (
    <div
      className="p-3 rounded-lg bg-white/50 backdrop-blur-sm border border-white/20 flex items-start gap-3 hover:shadow-md transition cursor-pointer"
      onClick={() => onOpen(event.noteId)}
    >
      <div className="w-10 h-10 rounded-full flex items-center justify-center bg-indigo-50 text-indigo-700 font-semibold">
        {event.type === "test" ? "T" : "Q"}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <div className="text-sm font-medium text-gray-800 line-clamp-2">
            {event.type === "test" ? "Tes Pemahaman" : "Quiz dibuat"}
          </div>
          <div className="text-xs text-gray-400">{timeLabel}</div>
        </div>
        <div className="text-xs text-gray-600 mt-1 line-clamp-2">
          {event.type === "test"
            ? summarizeTestPayload(event.payload)
            : summarizeQuizPayload(event.payload)}
        </div>
      </div>
    </div>
  );
}

/* helpers to summarize payloads */
function summarizeTestPayload(payload) {
  try {
    if (!payload) return "Hasil tes (detail tidak tersedia).";
    const score =
      payload.score ?? payload?.result?.score ?? payload?.result?.score;
    const strengths = payload.strengths || payload.result?.strengths || "";
    return `Score: ${score ?? "—"}%. ${
      strengths
        ? strengths.slice(0, 80) + (strengths.length > 80 ? "…" : "")
        : ""
    }`;
  } catch {
    return "Hasil tes.";
  }
}

function summarizeQuizPayload(payload) {
  try {
    if (!payload) return "Quiz (detail tidak tersedia).";
    if (Array.isArray(payload)) {
      return `Pertanyaan: ${payload.length} item. Contoh: ${
        payload[0]?.q?.slice(0, 80) ?? "—"
      }`;
    }
    return "Quiz dibuat.";
  } catch {
    return "Quiz.";
  }
}
