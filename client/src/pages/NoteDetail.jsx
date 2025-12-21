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

import { aiQueue } from "../utils/aiQueue";
import { recordReview } from "../services/notesService";

const genId = () =>
  Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);

export default function NoteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [note, setNote] = useState(null);
  const [text, setText] = useState("");
  const [editMode, setEditMode] = useState(false);

  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  const [isTestOpen, setIsTestOpen] = useState(false);
  const [isFlashcardOpen, setIsFlashcardOpen] = useState(false);
  const [teachOpen, setTeachOpen] = useState(false);

  const [showAllTests, setShowAllTests] = useState(false);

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
    setText(data.text || "");
  }, [id, navigate]);

  useEffect(() => {
    fetchNote();
  }, [fetchNote]);

  if (!note) {
    return (
      <div className="max-w-5xl mx-auto px-3 py-8 text-center text-gray-500">
        Memuat catatan...
      </div>
    );
  }

  /* ================= SAVE EDIT ================= */
  const saveEdit = async () => {
    await updateDoc(doc(db, "notes", id), { text });
    setEditMode(false);
    fetchNote();
  };

  const removeNote = async () => {
    if (!confirm("Hapus catatan ini?")) return;
    await deleteDoc(doc(db, "notes", id));
    navigate("/notes");
  };

  /* ================= AI SUMMARY ================= */
  const generateSummary = async () => {
    try {
      setLoadingSummary(true);
      const API_KEY = import.meta.env.VITE_GEMINI_KEY;

      const resp = await aiQueue.enqueue(() =>
        fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    { text: `Ringkas teks berikut secara singkat:\n\n${text}` },
                  ],
                },
              ],
            }),
          }
        )
      );

      const data = await resp.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

      await updateDoc(doc(db, "notes", id), {
        summary: raw.trim() || "(Tidak dapat merangkum)",
      });

      fetchNote();
    } finally {
      setLoadingSummary(false);
    }
  };

  /* ================= AI QUIZ ================= */
  const generateQuiz = async (num = 5) => {
    try {
      setLoadingQuiz(true);
      const API_KEY = import.meta.env.VITE_GEMINI_KEY;

      const prompt = `
Buatkan ${num} soal singkat (Q & A) dari teks berikut.
Format JSON:
{
  "questions": [
    { "q": "...", "a": "..." }
  ]
}
Teks:
${text}
`;

      const resp = await aiQueue.enqueue(() =>
        fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
            }),
          }
        )
      );

      const data = await resp.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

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
      const snap = await getDoc(ref);
      const old = snap.data();

      const newArr = old.quizzes ? [...old.quizzes, quizObj] : [quizObj];
      await updateDoc(ref, { quizzes: newArr });

      fetchNote();
      setIsFlashcardOpen(true);
    } finally {
      setLoadingQuiz(false);
    }
  };

  /* ================= SAVE TEST ================= */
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
  };

  /* ================= RENDER ================= */
  return (
    <div className="max-w-5xl mx-auto px-2 py-3 sm:px-6 sm:py-6">
      {/* HEADER ACTIONS */}
      <div className="flex items-center justify-between mb-3">
        {/* BACK ICON */}
        <Link
          to="/notes"
          aria-label="Kembali"
          className="
            w-9 h-9 flex items-center justify-center
            rounded-full
            bg-white/80 border
            shadow-sm
            hover:bg-white
            active:scale-90
            transition
          "
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5 text-gray-700"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </Link>

        {/* EDIT + DELETE */}
        <div className="flex gap-2">
          {/* EDIT */}
          <button
            onClick={() => setEditMode(!editMode)}
            className="
              w-9 h-9 flex items-center justify-center
              rounded-full bg-white/80 border shadow-sm
              hover:bg-white active:scale-90 transition
            "
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 text-gray-700"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16.862 3.487a2.121 2.121 0 013 3L7.125 19.225 3 21l1.775-4.125L16.862 3.487z"
              />
            </svg>
          </button>

          {/* DELETE */}
          <button
            onClick={removeNote}
            className="
              w-9 h-9 flex items-center justify-center
              rounded-full bg-red-50 border border-red-100
              hover:bg-red-100 active:scale-90 transition
            "
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 7h12M9 7V4h6v3M10 11v6M14 11v6M5 7l1 14h12l1-14"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* TITLE */}
      <h2 className="text-lg sm:text-2xl font-semibold mb-3 sm:mb-4">
        Detail Catatan
      </h2>

      {/* TOOLBAR */}
      <div className="sticky top-[64px] z-40 mb-3">
        <div className="flex gap-2 overflow-x-auto px-2 py-1.5 rounded-lg bg-white border shadow-sm">
          <ToolbarBtn
            label={loadingSummary ? "..." : "AI Summary"}
            color="purple"
            onClick={generateSummary}
          />
          <ToolbarBtn
            label={loadingQuiz ? "..." : "AI Quiz"}
            color="blue"
            onClick={() => generateQuiz(5)}
          />
          <ToolbarBtn
            label="Tes"
            color="green"
            onClick={() => setIsTestOpen(true)}
          />
          <ToolbarBtn
            label="Ajari"
            color="orange"
            onClick={() => setTeachOpen(true)}
          />
        </div>
      </div>

      {/* CONTENT */}
      <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-6 shadow">
        {editMode ? (
          <>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full h-36 border rounded-md p-2 text-sm"
            />
            <div className="flex justify-end mt-2">
              <button
                onClick={saveEdit}
                className="px-4 py-2 text-sm bg-green-600 text-white rounded-md"
              >
                Simpan
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="whitespace-pre-wrap text-sm sm:text-base">
              {note.text}
            </p>

            {note.summary && (
              <div className="mt-3 p-2.5 sm:p-3 rounded-md bg-gray-100">
                <h4 className="font-medium text-sm mb-1">Ringkasan</h4>
                <p className="text-sm">{note.summary}</p>
              </div>
            )}

            {Array.isArray(note.understandingTests) &&
              note.understandingTests.length > 0 && (
                <div className="mt-4 sm:mt-6">
                  <h3 className="text-base sm:text-lg font-semibold mb-2">
                    Riwayat Tes Pemahaman
                  </h3>

                  <div className="space-y-2">
                    {note.understandingTests
                      .slice()
                      .reverse()
                      .slice(0, 3)
                      .map((t) => (
                        <AccordionTest key={t.id} test={t} noteId={id} />
                      ))}
                  </div>

                  {note.understandingTests.length > 3 && (
                    <button
                      onClick={() => setShowAllTests(true)}
                      className="mt-2 text-xs text-indigo-600 hover:underline"
                    >
                      Lihat Semua ({note.understandingTests.length})
                    </button>
                  )}
                </div>
              )}

            <div className="mt-6 sm:mt-8">
              <ProgressChart tests={note.understandingTests} note={note} />
            </div>
          </>
        )}
      </div>

      {/* MODALS */}
      {isTestOpen && (
        <UnderstandingTestModal
          open
          onClose={() => setIsTestOpen(false)}
          noteText={note.text}
          noteId={id}
          onSaved={handleUnderstandingSaved}
        />
      )}

      {isFlashcardOpen && note.quizzes?.length > 0 && (
        <FlashcardPlayer
          quiz={note.quizzes[note.quizzes.length - 1]}
          onExit={() => setIsFlashcardOpen(false)}
        />
      )}

      {teachOpen && (
        <TeachAIModal
          open
          onClose={() => setTeachOpen(false)}
          noteText={note.text}
        />
      )}

      {showAllTests && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-2xl rounded-xl p-4 sm:p-6">
            <h3 className="text-lg font-semibold mb-3">Semua Tes Pemahaman</h3>
            <div className="space-y-2 max-h-[70vh] overflow-y-auto">
              {note.understandingTests
                .slice()
                .reverse()
                .map((t) => (
                  <AccordionTest key={t.id} test={t} noteId={id} />
                ))}
            </div>
            <div className="flex justify-end mt-3">
              <button
                onClick={() => setShowAllTests(false)}
                className="px-4 py-2 text-sm bg-gray-200 rounded-md"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= UI HELPERS ================= */

function ToolbarBtn({ label, color, onClick }) {
  const colors = {
    purple: "bg-purple-600 hover:bg-purple-700",
    blue: "bg-blue-600 hover:bg-blue-700",
    green: "bg-green-600 hover:bg-green-700",
    orange: "bg-orange-500 hover:bg-orange-600",
  };

  return (
    <button
      onClick={onClick}
      className={`
        px-3 py-1.5
        text-xs sm:text-sm
        text-white
        rounded-md
        whitespace-nowrap
        active:scale-95 transition
        ${colors[color]}
      `}
    >
      {label}
    </button>
  );
}
