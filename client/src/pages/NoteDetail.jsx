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

// ID Generator
const genId = () =>
  Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);

export default function NoteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  // STATES
  const [note, setNote] = useState(null);
  const [text, setText] = useState("");
  const [editMode, setEditMode] = useState(false);

  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  const [isTestOpen, setIsTestOpen] = useState(false);
  const [isFlashcardOpen, setIsFlashcardOpen] = useState(false);
  const [showAllTests, setShowAllTests] = useState(false);

  const [teachOpen, setTeachOpen] = useState(false);

  // Fetch Catatan
  const fetchNote = useCallback(async () => {
    const ref = doc(db, "notes", id);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      alert("Catatan tidak ditemukan.");
      navigate("/");
      return;
    }

    const data = snap.data();
    setNote({ id: snap.id, ...data });
    setText(data.text || "");
  }, [id, navigate]);

  useEffect(() => {
    fetchNote();
  }, [fetchNote]);

  // Simpan Edit
  const saveEdit = async () => {
    const ref = doc(db, "notes", id);
    await updateDoc(ref, { text });
    setEditMode(false);
    fetchNote();
  };

  const removeNote = async () => {
    if (!confirm("Hapus catatan ini?")) return;
    await deleteDoc(doc(db, "notes", id));
    navigate("/");
  };

  // RESET TES PEMAHAMAN
  const resetUnderstanding = async () => {
    if (!confirm("Hapus semua tes pemahaman?")) return;

    const ref = doc(db, "notes", id);
    await updateDoc(ref, { understandingTests: [] });

    fetchNote();
  };

  // --------------------------------------------------
  // AI SUMMARY
  // --------------------------------------------------
  const generateSummary = async () => {
    try {
      setLoadingSummary(true);
      const API_KEY = import.meta.env.VITE_GEMINI_KEY;

      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              { parts: [{ text: `Ringkas teks berikut secara singkat:\n\n${text}` }] }
            ]
          })
        }
      );

      const data = await resp.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

      const summary = raw.trim() || "(Tidak dapat merangkum)";

      await updateDoc(doc(db, "notes", id), { summary });
      fetchNote();
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSummary(false);
    }
  };

  // --------------------------------------------------
  // AI QUIZ → FLASHCARD AUTO OPEN
  // --------------------------------------------------
  const generateQuiz = async (numQuestions = 5) => {
    try {
      setLoadingQuiz(true);
      const API_KEY = import.meta.env.VITE_GEMINI_KEY;

      const prompt = `
Buatkan ${numQuestions} soal singkat (Q & A) dari teks berikut.
Jawaban dalam JSON:
{
  "questions": [
    { "q": "...", "a": "..." }
  ]
}
Teks:
${text}
`;

      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        }
      );

      const data = await resp.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

      let parsed = null;

      try {
        parsed = JSON.parse(raw);
      } catch {
        const match = raw.match(/\{[\s\S]*\}/m);
        if (match) parsed = JSON.parse(match[0]);
      }

      if (!parsed?.questions) {
        alert("Format quiz salah.");
        return;
      }

      const quizObj = {
        id: genId(),
        questions: parsed.questions,
        createdAt: Date.now(),
      };

      const ref = doc(db, "notes", id);
      const snap = await getDoc(ref);

      const old = snap.data();

      const newArr = Array.isArray(old?.quizzes)
        ? [...old.quizzes, quizObj]
        : [quizObj];

      await updateDoc(ref, { quizzes: newArr });

      fetchNote();

      setIsFlashcardOpen(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingQuiz(false);
    }
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div>

      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link to="/" className="text-indigo-600 hover:underline">
            ← Kembali
          </Link>
          <h2 className="text-2xl font-semibold text-gray-800 mt-2">
            Detail Catatan
          </h2>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setEditMode(!editMode)}
            className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
          >
            {editMode ? "Batal" : "Edit"}
          </button>

          <button
            onClick={removeNote}
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Hapus
          </button>
        </div>
      </div>

      {/* CARD CONTENT */}
      <div className="bg-white rounded-xl p-6 shadow-xl border border-gray-100">

        {/* EDIT MODE */}
        {editMode ? (
          <>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full h-40 border rounded p-2"
            />
            <div className="flex justify-end mt-3">
              <button
                onClick={saveEdit}
                className="px-4 py-2 bg-green-600 text-white rounded"
              >
                Simpan
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="whitespace-pre-wrap text-gray-800">{note?.text}</p>

            {/* ACTION BUTTONS */}
            <div className="flex flex-wrap gap-3 mt-6">

              <button
                onClick={generateSummary}
                className="px-4 py-2 rounded-lg bg-purple-600 text-white shadow hover:bg-purple-700"
              >
                {loadingSummary ? "Merangkum..." : "AI Summary"}
              </button>

              <button
                onClick={() => generateQuiz(5)}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700"
              >
                {loadingQuiz ? "Membuat Quiz..." : "AI Quiz"}
              </button>

              <button
                onClick={() => setIsTestOpen(true)}
                className="px-4 py-2 rounded-lg bg-green-600 text-white shadow hover:bg-green-700"
              >
                Tes Pemahaman
              </button>

              <button
                onClick={() => setTeachOpen(true)}
                className="px-4 py-2 rounded-lg bg-orange-500 text-white shadow hover:bg-orange-600"
              >
                Ajari AI
              </button>
            </div>

            {/* SUMMARY */}
            {note?.summary && (
              <div className="bg-gray-100 rounded p-4 mt-5">
                <h3 className="font-semibold text-gray-700 mb-2">Ringkasan</h3>
                <p className="text-sm text-gray-700">{note.summary}</p>
              </div>
            )}

            {/* TES PEMAHAMAN */}
            {Array.isArray(note?.understandingTests) &&
              note.understandingTests.length > 0 && (
                <div className="mt-8">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-semibold text-gray-800">Tes Pemahaman</h3>

                    <button
                      onClick={resetUnderstanding}
                      className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                    >
                      Reset Pemahaman
                    </button>
                  </div>

                  {/* Tampilkan 3 terakhir */}
                  {note.understandingTests
                    .slice()
                    .reverse()
                    .slice(0, 3)
                    .map((t) => (
                      <AccordionTest key={t.id} test={t} noteId={id} />
                    ))}

                  {note.understandingTests.length > 3 && (
                    <button
                      onClick={() => setShowAllTests(true)}
                      className="text-indigo-600 hover:underline mt-2"
                    >
                      Lihat semua ({note.understandingTests.length})
                    </button>
                  )}
                </div>
              )}

            {/* CHART */}
            {Array.isArray(note?.understandingTests) &&
              note.understandingTests.length > 0 && (
                <div className="mt-6">
                  <ProgressChart tests={note.understandingTests} />
                </div>
              )}
          </>
        )}
      </div>

      {/* MODALS ------------------------------------------------ */}

      {isTestOpen && (
        <UnderstandingTestModal
          open={isTestOpen}
          onClose={() => setIsTestOpen(false)}
          noteText={note?.text || ""}
          noteId={id}
          onSaved={() => {
            fetchNote();
            setIsTestOpen(false);
          }}
        />
      )}

      {/* FLASHCARD */}
      {isFlashcardOpen && note?.quizzes?.length > 0 && (
        <FlashcardPlayer
          quiz={note.quizzes[note.quizzes.length - 1]}
          onExit={() => setIsFlashcardOpen(false)}
        />
      )}

      {/* AJARI AI */}
      {teachOpen && (
        <TeachAIModal
          open={teachOpen}
          onClose={() => setTeachOpen(false)}
          noteText={note?.text || ""}
        />
      )}

      {/* MODAL SEMUA TES */}
      {showAllTests && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white w-full max-w-2xl p-6 rounded-xl shadow-xl">
            <h3 className="text-xl font-semibold mb-3">Semua Tes Pemahaman</h3>

            <div className="max-h-[70vh] overflow-y-auto space-y-3 pr-2">
              {note.understandingTests
                .slice()
                .reverse()
                .map((t) => (
                  <AccordionTest key={t.id} test={t} noteId={id} />
                ))}
            </div>

            <div className="flex justify-end mt-4">
              <button
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                onClick={() => setShowAllTests(false)}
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
