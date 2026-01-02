// src/pages/Settings.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { logout } from "../services/auth";

export default function Settings() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // State untuk efek loading saat Logout/Hapus Akun
  const [loading, setLoading] = useState(false);

  // 1. HANDLER LOGOUT
  const handleLogout = async () => {
    if (window.confirm("Yakin ingin keluar dari akun?")) {
      try {
        await logout();
        navigate("/login");
      } catch (error) {
        console.error("Logout failed", error);
        alert("Gagal logout. Coba lagi.");
      }
    }
  };

  // 2. HANDLER HAPUS AKUN (Simulasi)
  const handleDeleteAccount = () => {
    const confirm = window.prompt(
      "PERINGATAN: Data akan hilang permanen.\nKetik 'DELETE' untuk konfirmasi penghapusan akun."
    );

    if (confirm === "DELETE") {
      setLoading(true);
      // Simulasi proses delete di server
      setTimeout(async () => {
        alert("Permintaan penghapusan akun telah diproses.");
        await logout();
        navigate("/login");
      }, 1500);
    } else if (confirm !== null) {
      alert("Konfirmasi salah. Penghapusan dibatalkan.");
    }
  };

  return (
    <div className="pb-24 pt-4 animate-fade-in">
      {/* HEADER */}
      <div className="mb-8 px-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 flex items-center gap-3">
          <Icon name="cog" className="w-8 h-8 text-indigo-600" />
          Settings
        </h1>
        <p className="text-gray-500 mt-2 text-sm sm:text-base">
          Kelola profil dan keamanan akunmu.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* === KOLOM KIRI: KARTU PROFIL === */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white/60 backdrop-blur-xl border border-white/60 p-6 rounded-2xl shadow-sm flex flex-col items-center text-center">
            {/* Foto Profil */}
            <div className="w-24 h-24 rounded-full bg-indigo-50 p-1 mb-4 shadow-inner relative overflow-hidden group">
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
              {user?.displayName || "Pengguna"}
            </h2>
            <p className="text-sm text-gray-500 mb-4">{user?.email}</p>


          </div>
        </div>

        {/* === KOLOM KANAN: INFO & DANGER ZONE === */}
        <div className="lg:col-span-2 space-y-6">
          {/* 1. INFO APLIKASI */}
          <Section
            icon="info"
            title="Tentang Aplikasi"
            description="Informasi versi MemoRecall."
          >
            <div className="flex items-center justify-between py-2 border-b border-gray-100/50">
              <span className="text-sm text-gray-600">Versi Saat Ini</span>
              <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-2 py-1 rounded-md">
                v1.0.0 (Beta)
              </span>
            </div>
            <div className="pt-3">
              <p className="text-xs text-gray-400 leading-relaxed">
                MemoRecall menggunakan metode <i>Spaced Repetition</i>{" "}
                (Pengulangan Berjarak) untuk memaksimalkan daya ingat jangka
                panjangmu.
              </p>
            </div>
          </Section>

          {/* 2. ZONA BERBAHAYA (LOGOUT & DELETE) */}
          <div className="bg-red-50/50 backdrop-blur-sm border border-red-100 p-6 rounded-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                <Icon name="exclamation" className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-red-700">Zona Akun</h3>
                <p className="text-xs text-red-500/80">
                  Tindakan di bawah ini mempengaruhi akses akunmu.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {/* Tombol Logout */}
              <button
                onClick={handleLogout}
                className="flex-1 px-4 py-3 bg-white border border-red-200 text-red-600 font-semibold rounded-xl hover:bg-red-50 transition text-sm flex items-center justify-center gap-2 shadow-sm"
              >
                <Icon name="logout" className="w-4 h-4" />
                Keluar (Logout)
              </button>

              {/* Tombol Hapus Akun */}
              <button
                onClick={handleDeleteAccount}
                disabled={loading}
                className="flex-1 px-4 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition text-sm flex items-center justify-center gap-2 shadow-sm shadow-red-200 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Icon name="spinner" className="animate-spin w-4 h-4" />
                    Memproses...
                  </>
                ) : (
                  <>
                    <Icon name="trash" className="w-4 h-4" />
                    Hapus Akun
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// === COMPONENT HELPERS (Agar kode rapi) ===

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
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Icon({ name, className }) {
  const icons = {
    cog: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z"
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
    star: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
      />
    ),
    pencil: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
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
