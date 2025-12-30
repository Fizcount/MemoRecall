// src/pages/Settings.jsx
import { useState } from "react";
import { useAuth } from "../context/useAuth";
import { logout } from "../services/auth";

export default function Settings() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  // State Simulasi
  const [settings, setSettings] = useState({
    aiPersonality: "coach",
    difficulty: "normal",
    notifications: true,
    darkMode: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      // Ganti alert bawaan browser dengan logika notifikasi custom nanti
      console.log("Settings Saved:", settings);
    }, 1000);
  };

  return (
    <div className="pb-24 pt-4 animate-fade-in">
      {/* PAGE HEADER */}
      <div className="mb-8 px-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 flex items-center gap-3">
          <Icon name="adjustments" className="w-8 h-8 text-indigo-600" />
          Settings
        </h1>
        <p className="text-gray-500 mt-2 text-sm sm:text-base">
          Atur preferensi akun dan kecerdasan AI Anda di sini.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* === KOLOM KIRI: PROFILE CARD === */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white/60 backdrop-blur-xl border border-white/60 p-6 rounded-2xl shadow-sm flex flex-col items-center text-center">
            {/* Avatar */}
            <div className="w-24 h-24 rounded-full bg-indigo-50 p-1 mb-4 shadow-inner relative group overflow-hidden">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white">
                  <Icon name="user" className="w-10 h-10" />
                </div>
              )}
            </div>

            <h2 className="text-xl font-bold text-gray-800">
              {user?.displayName || "User MemoRecall"}
            </h2>
            <p className="text-sm text-gray-500 mb-4">{user?.email}</p>

            {/* Badge Plan */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-100 mb-6">
              <Icon name="star" className="w-3.5 h-3.5" />
              FREE PLAN
            </div>

            <button className="w-full py-2.5 px-4 rounded-xl border border-indigo-200 text-indigo-600 font-semibold hover:bg-indigo-50 transition text-sm flex items-center justify-center gap-2">
              <Icon name="sparkles" className="w-4 h-4" />
              Upgrade to Pro
            </button>
          </div>
        </div>

        {/* === KOLOM KANAN: FORM === */}
        <div className="lg:col-span-2 space-y-6">
          {/* 1. AI PREFERENCES */}
          <Section
            icon="brain"
            title="AI Personalization"
            description="Tentukan gaya bahasa dan metode pengajaran AI."
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Gaya Bahasa */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Icon name="chat" className="w-4 h-4 text-gray-400" />
                  Gaya Belajar AI
                </label>
                <div className="relative">
                  <select
                    name="aiPersonality"
                    value={settings.aiPersonality}
                    onChange={handleChange}
                    className="w-full p-3 pl-4 pr-10 rounded-xl bg-white/50 border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition appearance-none text-gray-700"
                  >
                    <option value="coach">
                      Supportive Coach (Menyemangati)
                    </option>
                    <option value="professor">
                      Strict Professor (Detail & Formal)
                    </option>
                    <option value="friend">Study Buddy (Santai)</option>
                    <option value="socratic">
                      Socratic Method (Banyak Bertanya)
                    </option>
                  </select>
                  <div className="absolute right-3 top-3.5 pointer-events-none text-gray-500">
                    <Icon name="chevronDown" className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Tingkat Kesulitan */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Icon name="chartBar" className="w-4 h-4 text-gray-400" />
                  Tingkat Kesulitan
                </label>
                <div className="relative">
                  <select
                    name="difficulty"
                    value={settings.difficulty}
                    onChange={handleChange}
                    className="w-full p-3 pl-4 pr-10 rounded-xl bg-white/50 border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition appearance-none text-gray-700"
                  >
                    <option value="easy">Pemula (Konsep Dasar)</option>
                    <option value="normal">Normal (Seimbang)</option>
                    <option value="hard">Ahli (Analisis Mendalam)</option>
                  </select>
                  <div className="absolute right-3 top-3.5 pointer-events-none text-gray-500">
                    <Icon name="chevronDown" className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </div>
          </Section>

          {/* 2. APP PREFERENCES */}
          <Section
            icon="deviceMobile"
            title="App Preferences"
            description="Pengaturan tampilan dan sistem notifikasi."
          >
            {/* Toggle: Notifications */}
            <div className="flex items-center justify-between py-2">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600 mt-1">
                  <Icon name="bell" className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-gray-700">Study Reminders</p>
                  <p className="text-xs text-gray-500">
                    Notifikasi jadwal review materi (Spaced Repetition).
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="notifications"
                  checked={settings.notifications}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            <div className="border-t border-gray-100 my-3"></div>

            {/* Toggle: Dark Mode */}
            <div className="flex items-center justify-between py-2">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-gray-100 rounded-lg text-gray-600 mt-1">
                  <Icon name="moon" className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-gray-700">Dark Mode</p>
                  <p className="text-xs text-gray-500">
                    Tampilan gelap untuk kenyamanan mata.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="darkMode"
                  checked={settings.darkMode}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gray-800"></div>
              </label>
            </div>
          </Section>

          {/* 3. DANGER ZONE */}
          <div className="bg-red-50/50 backdrop-blur-sm border border-red-100 p-6 rounded-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                <Icon name="exclamation" className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-red-700">Danger Zone</h3>
                <p className="text-sm text-red-600/70">
                  Tindakan ini permanen.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => logout()}
                className="flex-1 px-4 py-2.5 bg-white border border-red-200 text-red-600 font-semibold rounded-xl hover:bg-red-50 transition text-sm flex items-center justify-center gap-2"
              >
                <Icon name="logout" className="w-4 h-4" />
                Logout
              </button>
              <button className="flex-1 px-4 py-2.5 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition text-sm flex items-center justify-center gap-2">
                <Icon name="trash" className="w-4 h-4" />
                Delete Account
              </button>
            </div>
          </div>

          {/* SAVE BUTTON (STICKY) */}
          <div className="sticky bottom-6 flex justify-end z-30">
            <button
              onClick={handleSave}
              disabled={loading}
              className="
                shadow-xl shadow-indigo-500/30
                bg-gradient-to-r from-indigo-600 to-purple-600 
                text-white font-bold py-3 px-8 rounded-full 
                transform hover:scale-105 transition-all duration-300
                disabled:opacity-70 disabled:cursor-not-allowed
                flex items-center gap-2
              "
            >
              {loading ? (
                <>
                  <Icon name="spinner" className="animate-spin w-5 h-5" />
                  Saving...
                </>
              ) : (
                <>
                  <Icon name="save" className="w-5 h-5" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// === COMPONENT: SECTION WRAPPER ===
function Section({ icon, title, description, children }) {
  return (
    <div className="bg-white/60 backdrop-blur-xl border border-white/60 p-6 rounded-2xl shadow-sm">
      <div className="mb-6 flex items-start gap-4">
        <div className="p-3 bg-white rounded-xl shadow-sm text-indigo-600">
          <Icon name={icon} className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-800">{title}</h3>
          <p className="text-sm text-gray-500">{description}</p>
        </div>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

// === COMPONENT: ICON MANAGER (NO EMOJIS) ===
function Icon({ name, className }) {
  const icons = {
    adjustments: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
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
    brain: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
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
    star: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
      />
    ),
    chat: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
      />
    ),
    chartBar: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z"
      />
    ),
    chevronDown: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 9l-7 7-7-7"
      />
    ),
    deviceMobile: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
      />
    ),
    bell: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
      />
    ),
    moon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
      />
    ),
    exclamation: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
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
    trash: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      />
    ),
    save: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
      />
    ),
    spinner: (
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      ></path>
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
