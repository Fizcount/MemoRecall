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

  const mainRoutes = ["/", "/notes", "/features", "/about"];
  const isMainPage = mainRoutes.includes(location.pathname);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [location, setMenuOpen]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [menuOpen]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    if (profileOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [profileOpen]);

  // Tambahkan property 'icon' pada navLinks
  const navLinks = [
    { path: "/", label: "Beranda", icon: "home" },
    { path: "/notes", label: "Catatan", icon: "book" },
    { path: "/features", label: "Fitur", icon: "sparkles" },
    { path: "/about", label: "Tentang", icon: "info" },
  ];

  const profileLinks = [
    { path: "/profile", label: "My Profile", icon: "user" },
    { path: "/settings", label: "Settings", icon: "settings" },
    { path: "/help", label: "Help & Support", icon: "help", borderTop: true },
  ];

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async () => {
    try {
      await logout();
      setProfileOpen(false);
      closeMenu();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Gagal logout:", error);
    }
  };

  if (!user) return null;

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-20 backdrop-blur-xl bg-white/30 border-b border-white/30 shadow-sm transition-all duration-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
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

            <nav className="hidden sm:flex items-center gap-4">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  label={link.label}
                  icon={link.icon} // Pass icon name
                  activePath={location.pathname}
                />
              ))}

              <div className="relative ml-2" ref={profileRef}>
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

                <div
                  className={`absolute right-0 mt-3 w-56 rounded-xl bg-white/80 backdrop-blur-xl border border-white/60 shadow-xl overflow-hidden transition-all duration-200 origin-top-right z-30 ${profileOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}`}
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
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50/50 transition flex items-center gap-3"
                    >
                      <Icon name="logout" className="w-4 h-4" /> Logout
                    </button>
                  </div>
                </div>
              </div>
            </nav>

            <div className="sm:hidden">
              {isMainPage ? (
                <button
                  onClick={() => setMenuOpen(true)}
                  className="flex flex-col justify-center items-center w-10 h-10 gap-1.5 focus:outline-none rounded-lg hover:bg-white/40 transition-colors"
                >
                  <span className="block w-6 h-0.5 bg-gray-800 rounded-full"></span>
                  <span className="block w-6 h-0.5 bg-gray-800 rounded-full"></span>
                  <span className="block w-6 h-0.5 bg-gray-800 rounded-full"></span>
                </button>
              ) : (
                <button
                  onClick={() => navigate(-1)}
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

      <div className="h-[72px] w-full"></div>

      <div
        className={`fixed inset-0 z-[60] bg-black/20 backdrop-blur-[2px] transition-opacity duration-300 sm:hidden ${menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={closeMenu}
      />

      <div
        className={`fixed top-0 right-0 z-[70] h-full w-[280px] bg-white/70 backdrop-blur-2xl border-l border-white/40 shadow-2xl shadow-indigo-500/10 transform transition-transform duration-300 ease-in-out sm:hidden flex flex-col ${menuOpen ? "translate-x-0" : "translate-x-full"}`}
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
                  icon={link.icon} // Pass icon name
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
            onClick={handleLogout}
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

function NavLink({ to, label, activePath, icon }) {
  const active = activePath === to;
  return (
    <Link
      to={to}
      className={`flex items-center gap-2 text-sm font-medium tracking-wide transition-all duration-200 px-3 py-2 rounded-lg ${
        active
          ? "text-indigo-700 bg-indigo-50/50 font-semibold shadow-sm"
          : "text-gray-600 hover:text-gray-900 hover:bg-white/40"
      }`}
    >
      <Icon
        name={icon}
        className={`w-4 h-4 ${active ? "text-indigo-600" : "text-gray-400"}`}
      />
      {label}
    </Link>
  );
}

function MobileNavLink({ to, label, activePath, onClick, icon }) {
  const active = activePath === to;
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex w-full items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
        active
          ? "bg-white/80 text-indigo-700 shadow-sm border border-white/50"
          : "text-gray-600 hover:bg-white/40 hover:text-gray-900"
      }`}
    >
      <Icon
        name={icon}
        className={`w-5 h-5 ${active ? "text-indigo-600" : "text-gray-400"}`}
      />
      {label}
    </Link>
  );
}

function Icon({ name, className }) {
  const icons = {
    home: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
      />
    ),
    book: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
      />
    ),
    sparkles: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
      />
    ),
    info: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    ),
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
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z"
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
