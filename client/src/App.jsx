// src/App.jsx
import { Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import NoteDetail from "./pages/NoteDetail";
import Features from "./pages/Features";
import Notes from "./pages/Notes";


// FIXED: Import SVG as RAW
import logoSVG from "./assets/logo.svg?raw";

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-pink-100">
      <header
        className="
    sticky top-0 z-50
    backdrop-blur-xl bg-white/20
    border-b border-white/30
    shadow-[0_4px_20px_rgba(0,0,0,0.05)]
  "
      >
        <div
          className="
    max-w-5xl mx-auto px-6 py-3
    flex items-center justify-between
  "
        >
          {/* LOGO */}
          <Link to="/" className="flex items-center gap-4">
            <div
              className="w-10 h-10 opacity-90"
              dangerouslySetInnerHTML={{ __html: logoSVG }}
            />
            <span className="text-lg font-semibold text-gray-900 tracking-wide">
              MemoRecall
            </span>
          </Link>

          {/* NAVIGATION */}
          <nav className="flex items-center gap-6">
            <Link
              to="/"
              className="
          text-sm text-gray-700
          hover:text-gray-900
          transition font-medium tracking-wide
        "
            >
              Home
            </Link>

            <Link
              to="/Notes"
              className="
          text-sm text-gray-700
          hover:text-gray-900
          transition font-medium tracking-wide
        "
            >
              Notes
            </Link>

            <Link
              to="/features"
              className="
          text-sm text-gray-700
          hover:text-gray-900
          transition font-medium tracking-wide
        "
            >
              Features
            </Link>

            {/* Spacer */}
            <div className="w-4"></div>

            {/* Profile avatar */}
            <div
              className="
          w-10 h-10 rounded-full cursor-pointer
          bg-gradient-to-br from-gray-200 to-gray-300
          border border-white/50
          shadow-inner hover:scale-105 transition
        "
              title="Profil"
            />
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/note/:id" element={<NoteDetail />} />
          <Route path="/features" element={<Features />} />
          <Route path="/notes" element={<Notes />} />
        </Routes>
      </main>
    </div>
  );
}
