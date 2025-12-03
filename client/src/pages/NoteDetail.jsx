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

  const saveEdit = async () => {
    await updateDoc(doc(db, "notes", id), { text });
    setEditMode(false);
    fetchNote();
  };

  const removeNote = async () => {
    if (!confirm("Hapus catatan ini?")) return;
    await deleteDoc(doc(db, "notes", id));
    navigate("/");
  };

  // AI SUMMARY
  const generateSummary = async () => {
    try {
      setLoadingSummary(true);
      const API_KEY = import.meta.env.VITE_GEMINI_KEY;

      const resp = await aiQueue.enqueue(() =>
        fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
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
    } catch {
      alert("Gagal merangkum.");
    } finally {
      setLoadingSummary(false);
    }
  };

  // AI QUIZ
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
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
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

      if (!parsed?.questions) return alert("Format quiz salah.");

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
    } catch {
      alert("Gagal membuat quiz.");
    } finally {
      setLoadingQuiz(false);
    }
  };

  return (
    <div className="pb-16 max-w-3xl mx-auto px-4">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-6 mt-4">
        <div>
          <Link to="/" className="text-indigo-600 hover:underline">
            ← Kembali
          </Link>
          <h2 className="text-2xl font-semibold mt-2">Detail Catatan</h2>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setEditMode(!editMode)}
            className="px-3 py-1 bg-gray-200 rounded"
          >
            {editMode ? "Batal" : "Edit"}
          </button>

          <button
            onClick={removeNote}
            className="px-3 py-1 bg-red-500 text-white rounded"
          >
            Hapus
          </button>
        </div>
      </div>

      {/* STICKY TOOLBAR */}
      <div className="sticky top-[64px] z-40 bg-white/95 backdrop-blur border-b py-3 mb-4 shadow-sm">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={generateSummary}
            className="px-4 py-2 bg-purple-600 text-white rounded"
          >
            {loadingSummary ? "Merangkum..." : "AI Summary"}
          </button>

          <button
            onClick={() => generateQuiz(5)}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            {loadingQuiz ? "Membuat Quiz..." : "AI Quiz"}
          </button>

          <button
            onClick={() => setIsTestOpen(true)}
            className="px-4 py-2 bg-green-600 text-white rounded"
          >
            Tes Pemahaman
          </button>

          <button
            onClick={() => setTeachOpen(true)}
            className="px-4 py-2 bg-orange-500 text-white rounded"
          >
            Ajari AI
          </button>
        </div>
      </div>

      {/* CONTENT CARD */}
      <div className="bg-white rounded-xl p-6 shadow">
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
            <p className="whitespace-pre-wrap">{note?.text}</p>

            {note?.summary && (
              <div className="bg-gray-100 p-3 rounded mt-4">
                <h4 className="font-medium">Ringkasan</h4>
                <p className="mt-2">{note.summary}</p>
              </div>
            )}

            {Array.isArray(note?.understandingTests) &&
              note.understandingTests.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-lg font-semibold mb-3 text-gray-800">
                    Riwayat Tes Pemahaman
                  </h3>

                  <div className="space-y-3">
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
                      className="mt-3 text-indigo-600 hover:underline"
                    >
                      Lihat Semua ({note.understandingTests.length})
                    </button>
                  )}
                </div>
              )}

            {Array.isArray(note?.understandingTests) &&
              note.understandingTests.length > 0 && (
                <div className="mt-10">
                  <ProgressChart tests={note.understandingTests} />
                </div>
              )}
          </>
        )}
      </div>

      {/* MODALS */}
      {isTestOpen && (
        <UnderstandingTestModal
          open
          onClose={() => setIsTestOpen(false)}
          noteText={note?.text || ""}
          noteId={id}
          onSaved={() => {
            fetchNote();
            setIsTestOpen(false);
          }}
        />
      )}

      {isFlashcardOpen && note?.quizzes?.length > 0 && (
        <FlashcardPlayer
          quiz={note.quizzes[note.quizzes.length - 1]}
          onExit={() => setIsFlashcardOpen(false)}
        />
      )}

      {teachOpen && (
        <TeachAIModal
          open
          onClose={() => setTeachOpen(false)}
          noteText={note?.text || ""}
        />
      )}

      {showAllTests && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white w-full max-w-2xl rounded-xl shadow-lg p-6 animate-fadeIn">
            <h3 className="text-xl font-semibold mb-4">Semua Tes Pemahaman</h3>

            <div className="max-h-[70vh] overflow-y-auto pr-2 space-y-3">
              {note.understandingTests
                .slice()
                .reverse()
                .map((t) => (
                  <AccordionTest key={t.id} test={t} noteId={id} />
                ))}
            </div>

            <div className="flex justify-end mt-4">
              <button
                className="px-4 py-2 bg-gray-200 rounded"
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
