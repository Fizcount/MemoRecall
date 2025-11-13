// src/components/UnderstandingTestModal.jsx
import { useState } from "react";
import { db } from "../services/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";

const genId = () =>
  Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);

export default function UnderstandingTestModal({
  open,
  onClose,
  noteText,
  noteId,
  onSaved,
}) {
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  if (!open) return null;

  const submit = async () => {
    if (!answer.trim()) {
      alert("Tulis penjelasan dulu ya kak.");
      return;
    }

    try {
      setLoading(true);
      const API_KEY = import.meta.env.VITE_GEMINI_KEY;

      // ⭐ PROMPT DINAMIS — AI menyesuaikan bahasa user
      const prompt = `
Evaluasi penjelasan pengguna tentang materi berikut.
Nilai pemahaman dalam rentang 0–100%.

Ikuti bahasa yang digunakan oleh pengguna dalam penjelasannya.
- Jika pengguna menggunakan bahasa Indonesia, jawab dalam bahasa Indonesia.
- Jika pengguna menggunakan bahasa Inggris, jawab dalam bahasa Inggris.
- Jangan mencampur bahasa.

Format output dalam JSON:
{
  "score": number,
  "strengths": "string",
  "weaknesses": "string",
  "advice": "string"
}

Materi:
${noteText}

Penjelasan pengguna:
${answer}
`;

      // 🌐 Panggil Gemini 2.0 Flash
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      const data = await resp.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

      let parsed = null;

      // Tangkap JSON otomatis
      try {
        parsed = JSON.parse(raw);
      } catch {
        const match = raw.match(/\{[\s\S]*\}/m);
        if (match) parsed = JSON.parse(match[0]);
      }

      if (!parsed) {
        alert("AI tidak mengirim format JSON yang valid.");
        setLoading(false);
        return;
      }

      // 🔥 Simpan hasil tes ke Firestore
      const testObj = {
        id: genId(),
        createdAt: Date.now(),
        result: parsed, // JSON lengkap
      };

      const ref = doc(db, "notes", noteId);
      const snap = await getDoc(ref);
      const old = snap.data();

      const newTests = Array.isArray(old?.understandingTests)
        ? [...old.understandingTests, testObj]
        : [testObj];

      await updateDoc(ref, { understandingTests: newTests });

      // Tampilkan hasil di modal
      setResult(parsed);

      setLoading(false);
      if (typeof onSaved === "function") onSaved();
    } catch (err) {
      console.error(err);
      alert("Gagal mengirim ke AI.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Background Blur */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 bg-white w-full max-w-2xl rounded-xl p-6 shadow-xl animate-fadeIn">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Tes Pemahaman</h3>
          <button onClick={onClose} className="text-gray-600 text-lg">
            ✕
          </button>
        </div>

        <p className="text-gray-700 mb-2">
          Jelaskan kembali materi ini dengan bahasamu sendiri.
        </p>

        <textarea
          className="w-full h-40 border rounded p-3 text-gray-800 focus:ring focus:ring-indigo-300"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Tulis penjelasan kamu..."
        />

        {/* Tombol Submit */}
        <div className="flex justify-end mt-4">
          <button
            onClick={submit}
            disabled={loading}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 active:scale-95 transition disabled:opacity-50"
          >
            {loading ? "Menilai..." : "Kirim"}
          </button>
        </div>

        {/* HASIL */}
        {result && (
          <div className="mt-6 bg-gray-100 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">Hasil Evaluasi</h4>

            <p>
              <strong>Score:</strong> {result.score}%
            </p>
            <p className="mt-2">
              <strong>Strengths:</strong> {result.strengths}
            </p>
            <p className="mt-2">
              <strong>Weaknesses:</strong> {result.weaknesses}
            </p>
            <p className="mt-2">
              <strong>Advice:</strong> {result.advice}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
