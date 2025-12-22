// src/components/AddNoteModal.jsx
import { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { db, auth } from "../services/firebaseConfig";
import { aiQueue } from "../utils/aiQueue";

/* ================= AI HELPER (LOCAL, DINAMIS) ================= */
async function callAI({ prompt, model }) {
  const API_KEY = import.meta.env.VITE_OPENROUTER_KEY;

  const resp = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:5173",
      "X-Title": "MemoRecall",
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2,
    }),
  });

  const data = await resp.json();
  return data?.choices?.[0]?.message?.content ?? "";
}

/* ================= COMPONENT ================= */
export default function AddNoteModal({ open, onClose, fetchNotes }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const save = async () => {
    if (!text.trim()) return alert("Isi catatan dulu kakak!");
    if (!auth.currentUser) return alert("Login dulu ya kakak ❤️");

    try {
      setLoading(true);

      // 🔧 GANTI MODEL CUKUP DI SINI
      const AI_MODEL = "xiaomi/mimo-v2-flash:free";

      // 🔥 PROMPT AI: kategori + ikon
      const prompt = `
Berdasarkan isi teks berikut, tentukan kategori paling sesuai dan berikan emoji ikonnya.
Balas dalam format JSON:
{
  "category": "string",
  "icon": "emoji"
}

Aturan:
- Pilih kategori sederhana (misal: Web Dev, Belajar, Psikologi, Sains, Game Dev)
- Gunakan 1 emoji saja
- Ikuti makna teks pengguna

Teks:
${text}
`;

      // 🔒 Panggil AI lewat queue (anti 429)
      const raw = await aiQueue.enqueue(() =>
        callAI({
          model: AI_MODEL,
          prompt,
        })
      );

      // 🧠 Parsing JSON tahan banting
      let parsed = null;
      try {
        parsed = JSON.parse(raw);
      } catch {
        const match = raw.match(/\{[\s\S]*\}/m);
        if (match) parsed = JSON.parse(match[0]);
      }

      const category = parsed?.category || "General";
      const icon = parsed?.icon || "📝";

      // 🔥 Simpan ke Firestore
      await addDoc(collection(db, "notes"), {
        text: text.trim(),
        category,
        icon,
        createdAt: Date.now(),
        quizzes: [],
        understandingTests: [],
        summary: "",
        owner: auth.currentUser.uid,
      });

      setText("");
      setLoading(false);
      if (fetchNotes) fetchNotes();
      onClose();
    } catch (err) {
      console.error(err);
      setLoading(false);
      alert("Gagal menyimpan catatan.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative w-full max-w-xl bg-white rounded-2xl p-6 z-10 shadow-2xl">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold">Tambah Catatan</h3>
          <button onClick={onClose} className="text-gray-500">
            ✕
          </button>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tulis catatan..."
          className="w-full h-40 border rounded p-2"
        />

        <div className="flex justify-end gap-2 mt-3">
          <button onClick={onClose} className="px-3 py-1 bg-gray-200 rounded">
            Batal
          </button>

          <button
            onClick={save}
            disabled={loading}
            className="px-4 py-2 bg-indigo-600 text-white rounded active:scale-95 transition"
          >
            {loading ? "Menganalisis..." : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
}
