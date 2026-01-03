// src/components/TeachAIModal.jsx
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ReactMarkdown from "react-markdown";

import { aiQueue } from "../utils/aiQueue";
import { playSound, stopTypingSound } from "../utils/sound";
import { generateAI } from "../services/aiService";

export default function TeachAIModal({ open, onClose, noteText, onFinish }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [step, setStep] = useState(1);
  const [finished, setFinished] = useState(false);
  const [aiTyping, setAiTyping] = useState(false);

  // Hasil evaluasi sementara
  const [finalResult, setFinalResult] = useState(null);

  // State Suara
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [availableVoices, setAvailableVoices] = useState([]);

  const chatRef = useRef(null);
  const inputRef = useRef(null);

  // 1. LOAD VOICES
  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setAvailableVoices(voices);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  // Auto-scroll
  useEffect(() => {
    if (chatRef.current)
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, aiTyping]);

  // Auto-Focus
  useEffect(() => {
    if (open && !aiTyping && !finished && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 100);
    }
  }, [open, aiTyping, finished]);

  // Intro
  useEffect(() => {
    if (open) {
      playSound("modal-open");
      if (messages.length === 0) {
        const introText =
          "Halo! Saya siap belajar. Coba jelaskan topik ini kepada saya?";
        setMessages([
          {
            role: "assistant",
            id: "intro",
            text: introText,
          },
        ]);
        setTimeout(() => speak(introText), 500);
        document.body.style.overflow = "hidden";
      }
    } else {
      playSound("modal-close");
      cancelSpeech();
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [open]);

  if (!open) return null;

  /* ================= VOICE LOGIC ================= */

  const speak = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    const cleanText = text.replace(/[#*`_]/g, "");
    const utterance = new SpeechSynthesisUtterance(cleanText);

    const indoVoice =
      availableVoices.find(
        (v) => v.lang === "id-ID" && v.name.includes("Google")
      ) ||
      availableVoices.find(
        (v) => v.lang === "id-ID" && v.name.includes("Microsoft")
      ) ||
      availableVoices.find((v) => v.lang === "id-ID");

    if (indoVoice) {
      utterance.voice = indoVoice;
      utterance.lang = "id-ID";
    } else {
      utterance.lang = "id-ID";
    }

    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const cancelSpeech = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const toggleListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Browser ini tidak mendukung fitur suara. Gunakan Chrome/Edge.");
      return;
    }
    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "id-ID";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      playSound("click");
    };
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => (prev ? prev + " " + transcript : transcript));
    };
    recognition.onerror = (event) => {
      console.error("Speech Error:", event.error);
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };
    recognition.start();
  };

  /* ================= SEND MESSAGE ================= */
  const sendMessage = async () => {
    if (!input.trim() || aiTyping) return;

    cancelSpeech();

    const userContent = input;
    const userMsg = { role: "user", text: input, id: Date.now() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setAiTyping(true);
    playSound("send-whoosh");

    let prompt = "";

    // 🔥 PERBAIKAN LOGIC: Ganti 5 menjadi 6
    // Step 1-5: Generate Pertanyaan
    // Step 6: Evaluasi Akhir
    if (step === 6) {
      prompt = `
        BERTINDAK SEBAGAI: Evaluator Pendidikan.
        TUGAS: Evaluasi sesi "Ajari AI" ini. User telah mencoba menjelaskan materi kepadamu.
        
        Isi Catatan Asli: "${noteText ? noteText.slice(0, 5000) : ""}"
        Jawaban Terakhir User: "${userContent}"

        OUTPUT JSON MURNI (Wajib JSON valid, tanpa markdown tambahan):
        {
          "score": number (0-100),
          "feedback": "Ringkasan penilaian kinerja user dalam mengajar (max 2 kalimat)",
          "advice": "Satu saran konkrit untuk user"
        }
      `;
    } else {
      prompt = `
        Kamu adalah seseorang dewasa yang benar-benar belum memahami topik ini.
        Tugasmu adalah bertanya untuk menguji pemahaman pengguna.

        Buat pertanyaan ke-${step} dari total 5.
        Urutan tingkat:
        1. dasar
        2. definisi ulang
        3. hubungan konsep
        4. contoh konkret
        5. pertanyaan kritis

        HANYA bertanya. Jangan menjelaskan panjang lebar.

        Isi catatan:
        ${noteText ? noteText.slice(0, 10000) : ""}

        Penjelasan pengguna:
        ${userContent}
      `;
    }

    try {
      playSound("typing");
      const replyRaw = await aiQueue.enqueue(() =>
        generateAI({ type: "test", prompt })
      );
      stopTypingSound();

      let replyText = replyRaw;

      // 🔥 PERBAIKAN LOGIC: Cek step 6 untuk finish
      if (step === 6) {
        let resultData = {
          score: 75,
          feedback: "Sesi selesai.",
          advice: "Terus belajar!",
        };

        try {
          const cleanJson = replyRaw.replace(/```json|```/g, "").trim();
          resultData = JSON.parse(cleanJson);
          replyText = `### 🎓 Evaluasi Sesi\n\n**Skor Pengajaran: ${resultData.score}/100**\n\n${resultData.feedback}\n\n💡 *Saran: ${resultData.advice}*`;
        } catch (e) {
          console.warn("Gagal parse JSON hasil Teach AI", e);
          replyText = replyRaw;
        }

        setFinished(true);
        playSound("success");
        speak(`Skor pengajaranmu ${resultData.score}. ${resultData.feedback}`);

        setFinalResult({
          type: "Feynman Method (Teach AI)",
          score: resultData.score,
          strengths: "Kemampuan menjelaskan konsep secara verbal",
          weaknesses: resultData.advice,
          history: messages,
        });
      } else {
        replyText = `**Pertanyaan ${step}/5:**\n\n${replyRaw}`;
        setStep((prev) => prev + 1); // Increment: 1->2, 2->3 ... 5->6
        playSound("click");
        speak(replyText);
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          id: Date.now() + 1,
          text: replyText,
        },
      ]);
    } catch (err) {
      console.error("AI Error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          id: Date.now() + 1,
          text: "Maaf, koneksi terputus.",
        },
      ]);
      playSound("error");
    } finally {
      setAiTyping(false);
      stopTypingSound();
    }
  };

  /* ================= HANDLE MANUAL FINISH ================= */
  const handleFinishClick = () => {
    if (onFinish && finalResult) {
      onFinish(finalResult);
    } else {
      onClose();
    }
  };

  /* ================= RENDER UI ================= */
  return createPortal(
    <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col h-[85vh] overflow-hidden border border-gray-200 relative z-10">
        {/* HEADER */}
        <div className="px-6 py-4 border-b bg-indigo-50/50 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <ChatIcon />
              Mode Ajari AI
              {isSpeaking && (
                <span className="text-xs font-normal animate-pulse text-indigo-600">
                  🔊 Berbicara...
                </span>
              )}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {/* Tampilkan indikator step yg rapi (max 5 biar gak aneh pas loading step 6) */}
              {finished
                ? "Sesi Selesai"
                : `Pertanyaan ${step > 5 ? 5 : step} dari 5`}
            </p>
          </div>
          <button
            onClick={() => {
              cancelSpeech();
              onClose();
            }}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition"
          >
            <CloseIcon />
          </button>
        </div>

        {/* CHAT AREA */}
        <div
          ref={chatRef}
          className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/30 scroll-smooth"
        >
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex w-full ${
                m.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {m.role === "assistant" && (
                <button
                  onClick={() => speak(m.text)}
                  className="mr-2 mt-2 w-6 h-6 flex items-center justify-center rounded-full bg-white border border-gray-200 text-gray-400 hover:text-indigo-600 hover:border-indigo-200 transition"
                  title="Baca ulang"
                >
                  <SpeakerIcon />
                </button>
              )}

              <div
                className={`
                  max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm
                  prose prose-sm max-w-none
                  ${
                    m.role === "user"
                      ? "bg-indigo-600 text-white rounded-tr-none prose-invert"
                      : "bg-white border border-gray-100 text-gray-800 rounded-tl-none"
                  }
                `}
              >
                <ReactMarkdown>{m.text}</ReactMarkdown>
              </div>
            </div>
          ))}

          {aiTyping && (
            <div className="flex justify-start">
              <div className="bg-white border px-4 py-3 rounded-2xl rounded-tl-none text-xs text-gray-500 animate-pulse shadow-sm">
                Sedang berpikir...
              </div>
            </div>
          )}
        </div>

        {/* INPUT AREA */}
        <div className="p-4 bg-white border-t">
          {finished ? (
            <button
              onClick={handleFinishClick}
              className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 animate-scaleIn"
            >
              🎓 Selesai & Lanjut Refleksi →
            </button>
          ) : (
            <>
              <div className="relative flex gap-3 items-end">
                <button
                  onClick={toggleListening}
                  className={`
                    mb-0.5 p-3 rounded-xl transition-all duration-300 flex items-center justify-center shadow-sm
                    ${
                      isListening
                        ? "bg-red-500 text-white animate-pulse shadow-red-200"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }
                  `}
                  title="Bicara (Voice Input)"
                >
                  {isListening ? <MicIconActive /> : <MicIcon />}
                </button>

                <textarea
                  ref={inputRef}
                  className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none custom-scrollbar"
                  rows={2}
                  placeholder={
                    isListening ? "Mendengarkan..." : "Jawab pertanyaan AI..."
                  }
                  disabled={aiTyping}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                />

                <button
                  onClick={sendMessage}
                  disabled={aiTyping || !input.trim()}
                  className="mb-0.5 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 active:scale-95 disabled:opacity-50 transition-all shadow-md flex items-center justify-center"
                >
                  <SendIcon />
                </button>
              </div>

              <div className="text-center mt-2">
                <button
                  onClick={() => {
                    cancelSpeech();
                    onClose();
                  }}
                  className="text-[10px] text-gray-400 hover:text-red-500 transition font-medium"
                >
                  AKHIRI SESI
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ================= ICONS (SVG) ================= */
const ChatIcon = () => (
  <svg
    className="w-5 h-5 text-indigo-600"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
    />
  </svg>
);
const CloseIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M6 18L18 6M6 6l12 12"
    />
  </svg>
);
const SendIcon = () => (
  <svg
    className="w-5 h-5 transform rotate-90"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
    />
  </svg>
);
const SpeakerIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
    />
  </svg>
);
const MicIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
    />
  </svg>
);
const MicIconActive = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 18v3"
    />
  </svg>
);
