// src/components/TeachAIModal.jsx
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

import { aiQueue } from "../utils/aiQueue";
import { playSound, stopTypingSound } from "../utils/sound";

export default function TeachAIModal({ open, onClose, noteText }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [step, setStep] = useState(1);
  const [finished, setFinished] = useState(false);
  const [aiTyping, setAiTyping] = useState(false);

  const chatRef = useRef(null);
  const API_KEY = import.meta.env.VITE_GEMINI_KEY;

  useEffect(() => {
    if (chatRef.current)
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (open) playSound("modal-open");
    else playSound("modal-close");
  }, [open]);

  if (!open) return null;

  const askAI = async (prompt) => {
    setAiTyping(true);
    playSound("typing");

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent
?key=${API_KEY}`;
    const body = {
      contents: [{ parts: [{ text: prompt }] }],
    };

    try {
      const resp = await aiQueue.enqueue(() =>
        fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
      );

      const data = await resp.json();

      setAiTyping(false);
      stopTypingSound();

      return (
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "AI tidak dapat menjawab."
      );
    } catch (err) {
      setAiTyping(false);
      stopTypingSound();
      console.error("TeachAI Error:", err);
      throw err;
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) {
      playSound("error");
      return;
    }

    if (finished) return;

    const userMsg = {
      role: "user",
      text: input,
      id: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    playSound("send-whoosh");

    const userContent = input;
    setInput("");

    if (step === 5) {
      const finalPrompt = `
Buat EVALUASI AKHIR berdasarkan jawaban pengguna berikut:

"${userContent}"

Format:
- Persentase pemahaman (0–100%)
- Penjelasan 2 kalimat
- 1 saran belajar tambahan
`;
      try {
        const reply = await askAI(finalPrompt);

        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            id: Date.now(),
            text: `### 🎉 Sesi Selesai!\n\n${reply}`,
          },
        ]);

        playSound("success");
        setFinished(true);
      } catch {
        playSound("error");
      }
      return;
    }

    const prompt = `
Kamu adalah seseorang dewasa yang benar-benar belum memahami topik ini.
Tugasmu adalah bertanya untuk menguji pemahaman pengguna.

Buat pertanyaan ke-${step} dari total 5.
Urutan tingkat:
1. dasar
2. definisi ulang
3. hubungan konsep
4. contoh konkret
5. pertanyaan kritis

HANYA bertanya. Jangan menjelaskan.

Isi catatan:
${noteText}

Penjelasan pengguna:
${userContent}
`;

    try {
      const reply = await askAI(prompt);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          id: Date.now(),
          text: `**Pertanyaan ${step}/5:**\n\n${reply}`,
        },
      ]);

      playSound("click");
      setStep((s) => s + 1);
    } catch {
      playSound("error");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-3">
      <div className="bg-white w-full max-w-2xl rounded-xl shadow-xl p-6 flex flex-col max-h-[90vh]">
        <h2 className="text-xl font-semibold mb-3">Mode Ajari AI</h2>

        {!finished ? (
          <p className="text-sm text-gray-600 mb-2">
            {messages.length === 0
              ? "Jelaskan topik ini kepada AI…"
              : `Pertanyaan ${step}/5`}
          </p>
        ) : (
          <p className="text-sm text-green-700 mb-2">✔ Sesi selesai!</p>
        )}

        <div
          ref={chatRef}
          className="flex-1 overflow-y-auto border rounded-lg p-3 space-y-3 bg-gray-50"
        >
          {messages.map((m) => (
            <div
              key={m.id}
              className={`max-w-[75%] p-3 rounded-lg whitespace-pre-wrap ${
                m.role === "user"
                  ? "ml-auto bg-indigo-600 text-white"
                  : "mr-auto bg-gray-200 text-gray-900"
              }`}
            >
              <ReactMarkdown>{m.text}</ReactMarkdown>
            </div>
          ))}

          {aiTyping && (
            <div className="mr-auto bg-gray-200 text-gray-700 p-3 rounded-lg w-[150px] animate-pulse">
              AI sedang mengetik…
            </div>
          )}
        </div>

        <div className="flex gap-2 mt-4">
          <input
            className="flex-1 border rounded-lg px-3 py-2"
            placeholder={
              finished
                ? "Sesi selesai"
                : messages.length === 0
                ? "Berikan pemahaman awal kepada AI…"
                : "Jawab pertanyaan AI…"
            }
            disabled={finished}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                sendMessage();
              }
            }}
          />

          <button
            onClick={sendMessage}
            disabled={finished}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg active:scale-95 disabled:opacity-50"
          >
            Kirim
          </button>
        </div>

        <button
          onClick={() => {
            stopTypingSound();
            playSound("modal-close");
            onClose();
          }}
          className="mt-4 px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}
