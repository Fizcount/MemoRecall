// src/App.jsx
import { Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import NoteDetail from "./pages/NoteDetail";

// FIXED: Import SVG as RAW
import logoSVG from "./assets/logo.svg?raw";

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-pink-100">
      <header
        className="
          sticky top-0 z-50 
          bg-white/30 backdrop-blur-xl 
          border-b border-white/50
          shadow-sm
        "
      >
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          {/* LOGO FIX */}
          <Link to="/" className="flex items-center gap-4">
            <div
              className="w-10 h-10"
              dangerouslySetInnerHTML={{ __html: logoSVG }}
            />
            <span className="text-xl font-bold text-indigo-700">
              MemoRecall
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-sm text-gray-700 hover:text-indigo-700 transition"
            >
              Home
            </Link>

            <button
              onClick={() =>
                window.dispatchEvent(new CustomEvent("open-add-note"))
              }
              className="
                px-4 py-1.5 rounded-lg text-white text-sm 
                bg-indigo-600 hover:bg-indigo-700 
                active:scale-95 transition
                shadow-md shadow-indigo-300/40
              "
            >
              + Tambah
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/note/:id" element={<NoteDetail />} />
        </Routes>
      </main>
    </div>
  );
}
