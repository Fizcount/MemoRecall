// src/App.jsx
import { useState } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";

import Home from "./pages/Home";
import NoteDetail from "./pages/NoteDetail";
import Features from "./pages/Features";
import Notes from "./pages/Notes";

// SVG logo (RAW)
import logoSVG from "./assets/logo.svg?raw";

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  // auto close menu when route changes
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-pink-100">
      {/* ================= HEADER / NAVBAR ================= */}
      <header
        className="
          sticky top-0 z-50
          backdrop-blur-xl bg-white/30
          border-b border-white/30
          shadow-[0_4px_20px_rgba(0,0,0,0.05)]
        "
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between">
            {/* LOGO */}
            <Link
              to="/"
              className="flex items-center gap-3"
              onClick={closeMenu}
            >
              <div
                className="w-9 h-9 opacity-90"
                dangerouslySetInnerHTML={{ __html: logoSVG }}
              />
              <span className="text-lg font-semibold text-gray-900 tracking-wide">
                MemoRecall
              </span>
            </Link>

            {/* DESKTOP NAV */}
            <nav className="hidden sm:flex items-center gap-6">
              <NavLink to="/" label="Home" />
              <NavLink to="/notes" label="Notes" />
              <NavLink to="/features" label="Features" />

              {/* Avatar */}
              <div
                className="
                  w-9 h-9 rounded-full cursor-pointer
                  bg-gradient-to-br from-gray-200 to-gray-300
                  border border-white/50
                  shadow-inner hover:scale-105 transition
                "
                title="Profil"
              />
            </nav>

            {/* MOBILE BURGER */}
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="sm:hidden p-2 rounded-lg hover:bg-white/40 transition"
              aria-label="Toggle menu"
            >
              {menuOpen ? (
                // X icon
                <svg
                  className="w-6 h-6 text-gray-800"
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
              ) : (
                // Burger icon
                <svg
                  className="w-6 h-6 text-gray-800"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>

          {/* ================= MOBILE MENU ================= */}
          {menuOpen && (
            <div className="sm:hidden mt-4 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/40 shadow-lg overflow-hidden">
              <MobileNavLink to="/" label="Home" onClick={closeMenu} />
              <MobileNavLink to="/notes" label="Notes" onClick={closeMenu} />
              <MobileNavLink
                to="/features"
                label="Features"
                onClick={closeMenu}
              />

              {/* Profile */}
              <div className="flex items-center gap-3 px-4 py-3 border-t border-white/30">
                <div className="w-9 h-9 rounded-full bg-gray-200" />
                <div className="text-sm text-gray-700">Profil</div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* ================= MAIN CONTENT ================= */}
      <main className="max-w-6xl mx-auto p-4 sm:p-6">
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

/* ================= HELPER COMPONENTS ================= */

function NavLink({ to, label }) {
  const location = useLocation();
  const active = location.pathname === to;

  return (
    <Link
      to={to}
      className={`
        text-sm font-medium tracking-wide transition
        ${active ? "text-indigo-700" : "text-gray-700 hover:text-gray-900"}
      `}
    >
      {label}
    </Link>
  );
}

function MobileNavLink({ to, label, onClick }) {
  const location = useLocation();
  const active = location.pathname === to;

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`
        block px-4 py-3 text-sm transition
        ${
          active
            ? "bg-indigo-50 text-indigo-700 font-medium"
            : "text-gray-700 hover:bg-gray-100"
        }
      `}
    >
      {label}
    </Link>
  );
}
