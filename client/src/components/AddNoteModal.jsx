// src/components/AddNoteModal.jsx
import { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { db, auth } from "../services/firebaseConfig";
import { aiQueue } from "../utils/aiQueue"; // ⭐ Tambah ini

export default function AddNoteModal({ open, onClose, fetchNotes }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const save = async () => {
    if (!text.trim()) return alert("Isi catatan dulu kakak!");

    if (!auth.currentUser) {
      return alert("Login dulu ya kakak ❤️");
    }

    try {
      setLoading(true);

      const API_KEY = import.meta.env.VITE_GEMINI_KEY;

      // 🔥 PROMPT AI: Tentukan kategori + ikon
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

      // ⭐ FIXED — Gunakan antrean AI untuk mencegah 429
      const resp = await aiQueue.enqueue(() =>
        fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent
?key=${API_KEY}`,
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
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";

      let parsed = null;
      try {
        parsed = JSON.parse(raw);
      } catch {
        const match = raw.match(/\{[\s\S]*\}/m);
        if (match) parsed = JSON.parse(match[0]);
      }

      const category = parsed?.category || "General";
      const icon = parsed?.icon || "📝";

      // 🔥 Simpan catatan BARU ke Firestore
      await addDoc(collection(db, "notes"), {
        text: text.trim(),
        category,
        icon,
        createdAt: Date.now(),
        quizzes: [],
        understandingTests: [],
        summary: "",
        owner: auth.currentUser.uid, // ⭐ WAJIB UNTUK FIRESTORE RULES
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
