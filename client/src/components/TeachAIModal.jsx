// src/components/TeachAIModal.jsx
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { playSound, stopTypingSound } from "../utils/sound";

export default function TeachAIModal({ open, onClose, noteText }) {
  // -------------------------------
  // STATE
  // -------------------------------
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [step, setStep] = useState(1);
  const [finished, setFinished] = useState(false);
  const [aiTyping, setAiTyping] = useState(false);
  const [highlightId, setHighlightId] = useState(null);

  const chatRef = useRef(null);
  const API_KEY = import.meta.env.VITE_GEMINI_KEY;

  // -------------------------------
  // AUTO SCROLL
  // -------------------------------
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  // -------------------------------
  // OPEN / CLOSE SOUND
  // -------------------------------
  useEffect(() => {
    if (open) playSound("modal-open");
    else playSound("modal-close");

    return () => stopTypingSound(); // SAFETY
  }, [open]);

  if (!open) return null;

  // -------------------------------
  // AI REQUEST
  // -------------------------------
  const askAI = async (prompt) => {
    setAiTyping(true);
    playSound("typing");

    await new Promise((r) => setTimeout(r, 600 + Math.random() * 700));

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

    setAiTyping(false);
    stopTypingSound(); // <--- STOP di sini

    return (
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "AI tidak dapat memberikan respon."
    );
  };

  // -------------------------------
  // FINAL EVALUATION
  // -------------------------------
  const giveFinalEvaluation = async (userAnswer) => {
    const finalPrompt = `
Buat EVALUASI AKHIR berdasarkan jawaban pengguna:

"${userAnswer}"

Format:
- Persentase pemahaman (0–100%)
- Penjelasan singkat 2 kalimat
- 1 saran belajar tambahan
`;

    const reply = await askAI(finalPrompt);

    const aiMsg = {
      role: "assistant",
      text: `### 🎉 Sesi Selesai!\n\n${reply}`,
      id: Date.now(),
    };

    setMessages((prev) => [...prev, aiMsg]);
    setHighlightId(aiMsg.id);

    playSound("success");
    playSound("click");

    setFinished(true);
  };

  // -------------------------------
  // SEND MESSAGE
  // -------------------------------
  const sendMessage = async () => {
    if (!input.trim()) {
      playSound("error");
      return;
    }

    const msg = {
      role: "user",
      text: input,
      id: Date.now(),
    };

    setMessages((prev) => [...prev, msg]);
    playSound("send-whoosh");

    const userContent = input;
    setInput("");

    // STEP 5 = evaluasi akhir
    if (step === 5) {
      await giveFinalEvaluation(userContent);
      return;
    }

    // PROMPT ASLI
    const prompt = `
Kamu adalah seseorang dewasa yang benar-benar belum memahami topik ini.
Tugasmu adalah bertanya untuk menguji pemahaman pengguna.

Buat pertanyaan ke-${step} dari total 5.
Urutan tingkat kesulitan:
1. Dasar
2. Definisi ulang
3. Hubungan konsep
4. Contoh konkret
5. Pertanyaan kritis (Socratic)

JANGAN menjelaskan materi. Hanya bertanya.

Isi catatan:
${noteText}

Penjelasan pengguna:
${userContent}
`;

    const reply = await askAI(prompt);

    const aiMsg = {
      role: "assistant",
      text: `**Pertanyaan ${step}/5:**\n\n${reply}`,
      id: Date.now(),
    };

    setMessages((prev) => [...prev, aiMsg]);
    playSound("click");

    setHighlightId(aiMsg.id);
    setStep(step + 1);
  };

  // -------------------------------
  // UI
  // -------------------------------
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
      <div className="bg-white w-full max-w-2xl rounded-xl shadow-xl p-6 flex flex-col max-h-[90vh]">
        <h2 className="text-xl font-semibold mb-3">Mode Ajari AI</h2>

        {!finished ? (
          <p className="text-sm text-gray-600 mb-2">
            Kamu mengikuti sesi 5 tahap. Sekarang: <b>Pertanyaan {step} / 5</b>
          </p>
        ) : (
          <p className="text-sm text-green-700 mb-2">
            ✔ Sesi selesai! Kamu sudah menjawab semuanya.
          </p>
        )}

        {/* CHAT */}
        <div
          ref={chatRef}
          className="flex-1 overflow-y-auto border rounded-lg p-3 space-y-3 bg-gray-50"
        >
          {messages.map((m) => (
            <div
              key={m.id}
              className={`
                max-w-[75%] p-3 rounded-lg whitespace-pre-wrap
                ${
                  m.role === "user"
                    ? "ml-auto bg-indigo-600 text-white"
                    : "mr-auto bg-gray-200 text-gray-900"
                }
                ${highlightId === m.id ? "ai-highlight" : ""}
              `}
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

        {/* INPUT */}
        <div className="flex gap-2 mt-4">
          <input
            className="flex-1 border rounded-lg px-3 py-2"
            placeholder={
              finished
                ? "Sesi selesai"
                : messages.length === 0
                ? "Mulai jelaskan ke AI…"
                : "Jawab pertanyaan AI…"
            }
            value={input}
            disabled={finished}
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

        {/* CLOSE */}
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
