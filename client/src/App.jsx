import { useState, useRef, useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";

import Home from "./pages/Home";
import NoteDetail from "./pages/NoteDetail";
import Features from "./pages/Features";
import Notes from "./pages/Notes";
import Profile from "./pages/Profile";
import Login from "./pages/login";
import About from "./pages/About"; // ✅ Fix Import Halaman About

import ProtectedRoute from "./components/ProtectedRoute";
import { logout } from "./services/auth";
import { useAuth } from "./context/useAuth";

// ✅ Import logo sebagai variabel
import logoSVG from "./assets/logo.svg";

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  const { user } = useAuth();

  const closeMenu = () => setMenuOpen(false);

  // 🔒 click outside → close profile dropdown
  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }

    if (profileOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [profileOpen]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-pink-100 flex flex-col">
      {/* ================= HEADER / NAVBAR ================= */}
      {user && (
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
              <Link to="/" className="flex items-center gap-3 group">
                <div className="w-10 h-10 flex items-center justify-center overflow-hidden">
                  <img
                    src={logoSVG}
                    alt="MemoRecall Logo"
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <span className="text-xl font-bold text-gray-900 tracking-wide group-hover:text-indigo-600 transition-colors">
                  MemoRecall
                </span>
              </Link>

              {/* DESKTOP NAV */}
              <nav className="hidden sm:flex items-center gap-6">
                <NavLink to="/" label="Home" />
                <NavLink to="/notes" label="Notes" />
                <NavLink to="/features" label="Features" />
                <NavLink to="/about" label="About" />{" "}
                {/* ✅ Tambah About di Desktop */}
                {/* ===== Avatar + Dropdown ===== */}
                <div className="relative" ref={profileRef}>
                  <div
                    onClick={() => setProfileOpen((v) => !v)}
                    className="
                      w-9 h-9 rounded-full cursor-pointer
                      border border-white/50
                      shadow-inner hover:scale-105 transition
                      overflow-hidden bg-gray-200
                      ring-2 ring-transparent hover:ring-indigo-200
                    "
                    title={user?.email}
                  >
                    {user?.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt="avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-sm font-semibold text-gray-700 bg-gradient-to-br from-gray-100 to-gray-300">
                        {user?.email?.[0]?.toUpperCase() || "U"}
                      </div>
                    )}
                  </div>

                  {/* Dropdown Profile Desktop */}
                  <div
                    className={`
                      absolute right-0 mt-3 w-48
                      rounded-xl bg-white/90 backdrop-blur-xl
                      border border-white/40 shadow-xl overflow-hidden
                      transition-all duration-200 origin-top-right z-50
                      ${
                        profileOpen
                          ? "opacity-100 scale-100 translate-y-0"
                          : "opacity-0 scale-95 -translate-y-1 pointer-events-none"
                      }
                    `}
                  >
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-xs text-gray-500 truncate font-medium">
                        Signed in as
                      </p>
                      <p
                        className="text-sm font-semibold text-gray-800 truncate"
                        title={user?.email}
                      >
                        {user?.email}
                      </p>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="
                        block px-4 py-2 text-sm text-gray-700
                        hover:bg-indigo-50 hover:text-indigo-600 transition flex items-center gap-2
                      "
                    >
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
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7 7z"
                        />
                      </svg>
                      Profile
                    </Link>

                    <button
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                      }}
                      className="
                        w-full text-left px-4 py-2 text-sm
                        text-red-600 hover:bg-red-50 transition flex items-center gap-2
                      "
                    >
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
                          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                        />
                      </svg>
                      Logout
                    </button>
                  </div>
                </div>
              </nav>

              {/* MOBILE BURGER (ANIMATED) */}
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="sm:hidden flex flex-col justify-center items-center w-10 h-10 gap-1.5 focus:outline-none rounded-lg hover:bg-white/40 transition-colors"
                aria-label="Toggle menu"
              >
                <span
                  className={`
                    block w-6 h-0.5 bg-gray-800 rounded-full transition-transform duration-300 origin-center
                    ${menuOpen ? "rotate-45 translate-y-2" : ""}
                  `}
                ></span>
                <span
                  className={`
                    block w-6 h-0.5 bg-gray-800 rounded-full transition-opacity duration-300
                    ${menuOpen ? "opacity-0" : "opacity-100"}
                  `}
                ></span>
                <span
                  className={`
                    block w-6 h-0.5 bg-gray-800 rounded-full transition-transform duration-300 origin-center
                    ${menuOpen ? "-rotate-45 -translate-y-2" : ""}
                  `}
                ></span>
              </button>
            </div>

            {/* ================= MOBILE MENU (SLIDE DOWN ANIMATION) ================= */}
            <div
              className={`
                sm:hidden overflow-hidden transition-all duration-500 ease-in-out
                ${
                  menuOpen
                    ? "max-h-[500px] opacity-100 mt-4"
                    : "max-h-0 opacity-0 mt-0"
                }
              `}
            >
              <div className="rounded-2xl bg-white/90 backdrop-blur-xl border border-white/40 shadow-lg overflow-hidden flex flex-col">
                <MobileNavLink to="/" label="Home" onClick={closeMenu} />
                <MobileNavLink to="/notes" label="Notes" onClick={closeMenu} />
                <MobileNavLink
                  to="/features"
                  label="Features"
                  onClick={closeMenu}
                />
                <MobileNavLink to="/about" label="About" onClick={closeMenu} />{" "}
                {/* ✅ Tambah About di Mobile */}
                <div className="border-t border-gray-100 my-1"></div>
                <Link
                  to="/profile"
                  onClick={closeMenu}
                  className="px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-3 transition"
                >
                  <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                    {user?.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt="avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-600">
                        {user?.email?.[0]?.toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-medium">Profile</span>
                    <span className="text-xs text-gray-500">{user?.email}</span>
                  </div>
                </Link>
                <button
                  onClick={() => {
                    logout();
                    closeMenu();
                  }}
                  className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 flex items-center gap-3 transition"
                >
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
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  Logout
                </button>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* ================= MAIN CONTENT ================= */}
      <main className="flex-grow max-w-6xl mx-auto p-4 sm:p-6 w-full">
        <Routes>
          {/* PUBLIC */}
          <Route path="/login" element={<Login />} />
          <Route path="/features" element={<Features />} />

          {/* PROTECTED */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notes"
            element={
              <ProtectedRoute>
                <Notes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/note/:id"
            element={
              <ProtectedRoute>
                <NoteDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/about" // ✅ Route About baru
            element={
              <ProtectedRoute>
                <About />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>

      {/* ================= GLOBAL FOOTER (SVG CREDIT) ================= */}
      <footer className="py-8 text-center text-sm text-gray-500 bg-white/20 backdrop-blur-sm border-t border-white/20 mt-auto">
        <div className="max-w-6xl mx-auto px-4">
          <div className="font-semibold text-gray-700 tracking-tight">
            © {new Date().getFullYear()} Faiz Ramadhan Aji
          </div>

          <div className="mt-1 text-gray-500 text-xs">
            MemoRecall — Empowering your learning journey with AI.
          </div>

          <div className="mt-6 flex justify-center gap-6 items-center">
            {/* Instagram */}
            <a
              href="https://instagram.com/fizcount"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-pink-600 hover:-translate-y-1 transition-all duration-300"
              aria-label="Instagram"
              title="Visit Instagram"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>

            {/* GitHub */}
            <a
              href="https://github.com/fizcount"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-gray-900 hover:-translate-y-1 transition-all duration-300"
              aria-label="GitHub"
              title="Visit GitHub"
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
            </a>

            {/* Email */}
            <a
              href="mailto:faizramadhan4444@gmail.com"
              className="text-gray-400 hover:text-indigo-600 hover:-translate-y-1 transition-all duration-300"
              aria-label="Email"
              title="Send Email"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </a>
          </div>
        </div>
      </footer>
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
        text-sm font-medium tracking-wide transition-colors duration-200 px-3 py-2 rounded-lg
        ${
          active
            ? "text-indigo-700 bg-indigo-50/50"
            : "text-gray-600 hover:text-gray-900 hover:bg-white/40"
        }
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
        block px-4 py-3 text-sm transition-colors duration-200
        ${
          active
            ? "bg-indigo-50 text-indigo-700 font-medium border-l-4 border-indigo-500"
            : "text-gray-700 hover:bg-gray-100 border-l-4 border-transparent"
        }
      `}
    >
      {label}
    </Link>
  );
}
