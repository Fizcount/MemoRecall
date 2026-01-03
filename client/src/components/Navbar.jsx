// src/components/Navbar.jsx
import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { logout } from "../services/auth";
import logoSVG from "../assets/logo.svg";

export default function Navbar({ menuOpen, setMenuOpen }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Halaman Utama pakai Burger Menu, Halaman Detail pakai Back Button
  const mainRoutes = ["/", "/notes", "/features", "/about"];
  const isMainPage = mainRoutes.includes(location.pathname);

  // Tutup menu saat pindah halaman
  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [location, setMenuOpen]);

  // Disable scroll saat menu mobile terbuka
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [menuOpen]);

  // Klik di luar dropdown profil untuk menutupnya
  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    if (profileOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [profileOpen]);

  const navLinks = [
    { path: "/", label: "Home" },
    { path: "/notes", label: "Notes" },
    { path: "/features", label: "Features" },
    { path: "/about", label: "About" },
  ];

  const profileLinks = [
    { path: "/profile", label: "My Profile", icon: "user" },
    { path: "/settings", label: "Settings", icon: "settings" },
    { path: "/help", label: "Help & Support", icon: "help", borderTop: true },
  ];

  const closeMenu = () => setMenuOpen(false);

  if (!user) return null;

  return (
    <>
      {/* PERBAIKAN Z-INDEX: 
        Diubah ke z-20. 
        Hierarki: Konten (0) < Navbar (20) < Flashcard/Modal (50++)
      */}
      <header className="fixed top-0 left-0 right-0 z-20 backdrop-blur-xl bg-white/30 border-b border-white/30 shadow-sm transition-all duration-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between">
            {/* KIRI: LOGO & BACK BUTTON (DESKTOP) */}
            <div className="flex items-center gap-3">
              {/* Back Button Desktop */}
              {!isMainPage && (
                <button
                  onClick={() => navigate(-1)}
                  className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full hover:bg-white/50 text-gray-600 transition"
                  title="Kembali"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
              )}

              {/* LOGO - Hapus z-50 berlebih, cukup relative */}
              <Link to="/" className="flex items-center gap-3 group relative">
                <div className="w-10 h-10 flex items-center justify-center overflow-hidden">
                  <img
                    src={logoSVG}
                    alt="Logo"
                    className="w-full h-full object-contain group-hover:scale-110 transition duration-300"
                  />
                </div>
                <span className="text-xl font-bold tracking-wide transition-all duration-300 bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 group-hover:from-indigo-500 group-hover:to-pink-500 group-hover:scale-105">
                  MemoRecall
                </span>
              </Link>
            </div>

            {/* DESKTOP NAV */}
            <nav className="hidden sm:flex items-center gap-6">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  label={link.label}
                  activePath={location.pathname}
                />
              ))}

              {/* Avatar Dropdown */}
              <div className="relative" ref={profileRef}>
                <div
                  onClick={() => setProfileOpen((v) => !v)}
                  className="w-9 h-9 rounded-full cursor-pointer border border-white/50 shadow-inner hover:scale-105 transition overflow-hidden bg-gray-200 ring-2 ring-transparent hover:ring-indigo-200"
                >
                  {user?.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt="avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm font-semibold text-gray-700 bg-gray-100">
                      {user?.email?.[0]?.toUpperCase()}
                    </div>
                  )}
                </div>

                {/* Dropdown Content - z-30 agar di atas header tapi di bawah modal */}
                <div
                  className={`absolute right-0 mt-3 w-56 rounded-xl bg-white/80 backdrop-blur-xl border border-white/60 shadow-xl overflow-hidden transition-all duration-200 origin-top-right z-30 ${
                    profileOpen
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-95 pointer-events-none"
                  }`}
                >
                  <div className="px-4 py-3 border-b border-gray-100/50 bg-white/40">
                    <p className="text-xs text-gray-500 font-medium">
                      Signed in as
                    </p>
                    <p
                      className="text-sm font-bold text-gray-800 truncate"
                      title={user?.email}
                    >
                      {user?.email}
                    </p>
                    <span className="mt-1 inline-block px-2 py-0.5 text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-full">
                      FREE PLAN
                    </span>
                  </div>
                  <div className="py-1">
                    {profileLinks.map((item) => (
                      <div key={item.path}>
                        {item.borderTop && (
                          <div className="border-t border-gray-100/50 my-1"></div>
                        )}
                        <Link
                          to={item.path}
                          onClick={() => setProfileOpen(false)}
                          className="px-4 py-2 text-sm text-gray-700 hover:bg-indigo-50/50 hover:text-indigo-600 transition flex items-center gap-3"
                        >
                          <Icon
                            name={item.icon}
                            className="w-4 h-4 text-gray-400"
                          />
                          {item.label}
                        </Link>
                      </div>
                    ))}
                    <div className="border-t border-gray-100/50 my-1"></div>
                    <button
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50/50 transition flex items-center gap-3"
                    >
                      <Icon name="logout" className="w-4 h-4" /> Logout
                    </button>
                  </div>
                </div>
              </div>
            </nav>

            {/* MOBILE BUTTON (DYNAMIC) */}
            <div className="sm:hidden">
              {isMainPage ? (
                // TAMPILKAN BURGER MENU (Di Halaman Utama)
                <button
                  onClick={() => setMenuOpen(true)}
                  className="flex flex-col justify-center items-center w-10 h-10 gap-1.5 focus:outline-none rounded-lg hover:bg-white/40 transition-colors"
                >
                  <span className="block w-6 h-0.5 bg-gray-800 rounded-full"></span>
                  <span className="block w-6 h-0.5 bg-gray-800 rounded-full"></span>
                  <span className="block w-6 h-0.5 bg-gray-800 rounded-full"></span>
                </button>
              ) : (
                // TAMPILKAN BACK BUTTON (Di Halaman Detail)
                <button
                  onClick={() => navigate(-1)} // Logic Undo/Back
                  className="flex justify-center items-center w-10 h-10 rounded-lg hover:bg-white/40 transition-colors text-gray-700"
                >
                  <svg
                    className="w-7 h-7"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* SPACER DIV (Penting: Biar konten tidak ketutupan Header Fixed) */}
      <div className="h-[72px] w-full"></div>

      {/* ================= MOBILE SIDE DRAWER ================= */}
      {/* z-index Drawer dibuat sangat tinggi (60 & 70) agar tetap menutupi navbar (20) jika dibuka */}
      <div
        className={`fixed inset-0 z-[60] bg-black/20 backdrop-blur-[2px] transition-opacity duration-300 sm:hidden ${
          menuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={closeMenu}
      />

      <div
        className={`
          fixed top-0 right-0 z-[70] h-full w-[280px] 
          bg-white/70 backdrop-blur-2xl border-l border-white/40 shadow-2xl shadow-indigo-500/10
          transform transition-transform duration-300 ease-in-out sm:hidden flex flex-col
          ${menuOpen ? "translate-x-0" : "translate-x-full"}
        `}
      >
        <div className="flex items-center justify-between p-5 border-b border-white/30">
          <span className="font-bold text-lg text-gray-800 tracking-tight">
            Menu
          </span>
          <button
            onClick={closeMenu}
            className="p-2 rounded-full hover:bg-white/50 text-gray-500 transition"
          >
            <svg
              className="w-6 h-6"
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
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          <div className="px-4 mb-2">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 pl-2">
              Navigation
            </p>
            <div className="space-y-1">
              {navLinks.map((link) => (
                <MobileNavLink
                  key={link.path}
                  to={link.path}
                  label={link.label}
                  activePath={location.pathname}
                  onClick={closeMenu}
                />
              ))}
            </div>
          </div>

          <div className="border-t border-white/30 my-4 mx-6"></div>

          <div className="px-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 pl-2">
              Account
            </p>
            <div className="space-y-1">
              {profileLinks.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={closeMenu}
                  className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 rounded-xl hover:bg-white/60 hover:text-indigo-600 transition border border-transparent hover:border-white/40 hover:shadow-sm"
                >
                  <Icon name={item.icon} className="w-5 h-5 text-gray-400" />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-white/30 bg-white/30">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-white/80 flex items-center justify-center text-indigo-600 font-bold overflow-hidden border border-white shadow-sm">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  className="w-full h-full object-cover"
                />
              ) : (
                user?.email?.[0]?.toUpperCase()
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate">
                {user?.email}
              </p>
              <p className="text-xs text-indigo-600 font-medium">Free Plan</p>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              closeMenu();
            }}
            className="w-full py-3 rounded-xl bg-red-50/80 hover:bg-red-100 text-red-600 font-medium text-sm transition flex items-center justify-center gap-2 border border-red-100"
          >
            <Icon name="logout" className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>
    </>
  );
}

// ================= HELPER COMPONENTS =================

function NavLink({ to, label, activePath }) {
  const active = activePath === to;
  return (
    <Link
      to={to}
      className={`text-sm font-medium tracking-wide transition-colors duration-200 px-3 py-2 rounded-lg ${
        active
          ? "text-indigo-700 bg-indigo-50/50 font-semibold"
          : "text-gray-600 hover:text-gray-900 hover:bg-white/40"
      }`}
    >
      {label}
    </Link>
  );
}

function MobileNavLink({ to, label, activePath, onClick }) {
  const active = activePath === to;
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex w-full items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
        active
          ? "bg-white/80 text-indigo-700 shadow-sm border border-white/50"
          : "text-gray-600 hover:bg-white/40 hover:text-gray-900"
      }`}
    >
      {label}
    </Link>
  );
}

function Icon({ name, className }) {
  const icons = {
    user: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7 7z"
      />
    ),
    settings: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
    ),
    help: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    ),
    logout: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
      />
    ),
  };
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      {icons[name]}
    </svg>
  );
}
