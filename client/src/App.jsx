import { useState, useRef, useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";

import Home from "./pages/Home";
import NoteDetail from "./pages/NoteDetail";
import Features from "./pages/Features";
import Notes from "./pages/Notes";
import Profile from "./pages/Profile";
import Login from "./pages/login";

import ProtectedRoute from "./components/ProtectedRoute";
import { logout } from "./services/auth";
import { useAuth } from "./context/useAuth";

// SVG logo (RAW)
import logoSVG from "./assets/logo.svg?raw";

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
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-pink-100">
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
              <Link to="/" className="flex items-center gap-4">
                <div
                  className="w-9 h-9 opacity-90 relative -top-[4px]"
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

                {/* ===== Avatar + Dropdown ===== */}
                <div className="relative" ref={profileRef}>
                  <div
                    onClick={() => setProfileOpen((v) => !v)}
                    className="
                      w-9 h-9 rounded-full cursor-pointer
                      border border-white/50
                      shadow-inner hover:scale-105 transition
                      overflow-hidden bg-gray-200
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
                      <div className="w-full h-full flex items-center justify-center text-sm font-semibold text-gray-700">
                        {user?.email?.[0]?.toUpperCase() || "U"}
                      </div>
                    )}
                  </div>

                  {/* Dropdown */}
                  <div
                    className={`
                      absolute right-0 mt-3 w-48
                      rounded-xl bg-white/90 backdrop-blur-xl
                      border border-white/40 shadow-lg overflow-hidden
                      transition-all duration-200 origin-top-right
                      ${
                        profileOpen
                          ? "opacity-100 scale-100 translate-y-0"
                          : "opacity-0 scale-95 -translate-y-1 pointer-events-none"
                      }
                    `}
                  >
                    <div className="px-4 py-3 text-xs text-gray-500 truncate">
                      {user?.email}
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="
                        block px-4 py-2 text-sm text-gray-700
                        hover:bg-gray-100 transition
                      "
                    >
                      Profile
                    </Link>

                    <button
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                      }}
                      className="
                        w-full text-left px-4 py-2 text-sm
                        text-red-600 hover:bg-red-50 transition
                      "
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </nav>

              {/* MOBILE BURGER */}
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="sm:hidden p-2 rounded-lg hover:bg-white/40 transition"
              >
                ☰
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

                <Link
                  to="/profile"
                  onClick={closeMenu}
                  className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Profile
                </Link>

                <button
                  onClick={() => {
                    logout();
                    closeMenu();
                  }}
                  className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </header>
      )}

      {/* ================= MAIN CONTENT ================= */}
      <main className="max-w-6xl mx-auto p-4 sm:p-6">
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
