import { useRef, useState } from "react";

export default function SmartNoteInput({ value, onChange }) {
  const fileRef = useRef(null);
  const [listening, setListening] = useState(false);

  /* ================= FILE UPLOAD ================= */
  const handleFile = (file) => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      onChange(e.target.result);
    };
    reader.readAsText(file);
  };

  /* ================= VOICE INPUT ================= */
  const startVoice = () => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Voice input tidak didukung di browser ini.");
      return;
    }

    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = "id-ID";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);

    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      onChange(value + (value ? "\n" : "") + transcript);
    };

    recognition.start();
  };

  return (
    <div className="border rounded-xl p-4 bg-gray-50">
      {/* TEXT AREA */}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Masukkan catatan di sini atau upload file…"
        className="w-full h-48 resize-none bg-transparent outline-none text-sm"
      />

      {/* ACTIONS */}
      <div className="flex gap-2 mt-3 flex-wrap">
        <button
          onClick={() => navigator.clipboard.readText().then(onChange)}
          className="px-3 py-1.5 rounded-lg bg-white border text-sm hover:bg-gray-100"
        >
          📋 Paste Text
        </button>

        <button
          onClick={startVoice}
          className={`px-3 py-1.5 rounded-lg border text-sm ${
            listening
              ? "bg-red-100 text-red-700"
              : "bg-white hover:bg-gray-100"
          }`}
        >
          🎙️ {listening ? "Mendengarkan…" : "Voice"}
        </button>

        <input
          ref={fileRef}
          type="file"
          accept=".txt,.md"
          hidden
          onChange={(e) => handleFile(e.target.files[0])}
        />
      </div>
    </div>
  );
}
