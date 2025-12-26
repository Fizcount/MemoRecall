// src/components/SmartNoteInput.jsx
import { useState, useRef } from "react";

export default function SmartNoteInput({
  value,
  onChange,
  placeholder,
  className,
}) {
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef(null);

  /* ================= VOICE INPUT HANDLER ================= */
  const toggleListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Browser tidak mendukung input suara. Gunakan Chrome/Edge.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "id-ID";
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      // Tambahkan spasi jika sudah ada teks
      const newValue = value ? value + " " + transcript : transcript;
      onChange(newValue);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  /* ================= PASTE HANDLER ================= */
  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        const newValue = value ? value + "\n" + text : text;
        onChange(newValue);
        // Fokus balik ke textarea
        if (textareaRef.current) textareaRef.current.focus();
      }
    } catch (err) {
      console.error("Gagal paste:", err);
      alert("Gagal membaca clipboard. Pastikan izin diberikan.");
    }
  };

  return (
    <div className={`relative group ${className}`}>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || "Tulis catatan..."}
        className="
          w-full min-h-[300px] p-5 pb-16
          bg-white/50 border border-white/60 rounded-2xl
          text-gray-800 text-sm leading-relaxed
          placeholder-gray-400
          focus:ring-2 focus:ring-indigo-200 focus:bg-white/80 focus:border-indigo-300
          outline-none resize-none transition-all shadow-inner custom-scrollbar
        "
      />

      {/* --- TOOLBAR BUTTONS (Floating Bottom Right) --- */}
      <div className="absolute bottom-4 right-4 flex items-center gap-2">
        {/* Tombol Paste */}
        <button
          onClick={handlePaste}
          className="
            p-2.5 rounded-xl
            bg-white border border-gray-200 text-gray-500
            hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50
            transition-all shadow-sm active:scale-95
          "
          title="Tempel dari Clipboard"
        >
          <ClipboardIcon />
        </button>

        {/* Tombol Voice */}
        <button
          onClick={toggleListening}
          className={`
            p-2.5 rounded-xl flex items-center gap-2
            transition-all shadow-sm active:scale-95
            ${
              isListening
                ? "bg-red-500 border-red-500 text-white animate-pulse shadow-red-200 ring-2 ring-red-100"
                : "bg-white border border-gray-200 text-gray-500 hover:text-red-500 hover:border-red-200 hover:bg-red-50"
            }
          `}
          title="Input Suara"
        >
          {isListening ? <MicActiveIcon /> : <MicIcon />}
        </button>
      </div>
    </div>
  );
}

/* ================= ICONS (SVG) ================= */

const ClipboardIcon = () => (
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
      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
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

const MicActiveIcon = () => (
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
