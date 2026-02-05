// src/pages/login.jsx
import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { loginWithGoogle } from "../services/auth";
import logoSVG from "../assets/logo.svg";

export default function Login() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Redirect jika user sudah login
  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      await loginWithGoogle();
      navigate("/", { replace: true });
    } catch (err) {
      console.error(err);
      alert("Gagal login. Pastikan koneksi internet stabil.");
    } finally {
      setLoading(false);
    }
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-indigo-100 selection:text-indigo-700 overflow-x-hidden">
      {/* ================= NAVBAR ================= */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-white/30 border-b border-white/30 shadow-sm transition-all duration-300">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between">
            {/* KIRI: LOGO */}
            <div className="flex items-center gap-3">
              <div
                className="flex items-center gap-3 group relative cursor-pointer"
                onClick={() => navigate("/")}
              >
                <div className="w-10 h-10 flex items-center justify-center overflow-hidden">
                  <img
                    src={logoSVG}
                    alt="Logo"
                    className="w-full h-full object-contain group-hover:scale-110 transition duration-300"
                  />
                </div>
                <span className="text-xl font-bold tracking-wide transition-all duration-300 bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 group-hover:from-indigo-500 group-hover:to-pink-500">
                  MemoRecall
                </span>
              </div>
            </div>

            {/* TENGAH: NAV LINKS */}
            <div className="hidden md:flex items-center gap-4">
              <button
                onClick={() => scrollTo("features")}
                className="flex items-center gap-2 text-sm font-medium tracking-wide text-gray-600 hover:text-indigo-700 hover:bg-white/40 px-3 py-2 rounded-lg transition-all duration-200"
              >
                <SparklesIcon className="w-4 h-4 text-gray-400" />
                Fitur
              </button>
              <button
                onClick={() => scrollTo("method")}
                className="flex items-center gap-2 text-sm font-medium tracking-wide text-gray-600 hover:text-indigo-700 hover:bg-white/40 px-3 py-2 rounded-lg transition-all duration-200"
              >
                <MethodIcon className="w-4 h-4 text-gray-400" />
                Metode
              </button>
            </div>

            {/* KANAN: LOGIN BUTTON */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleGoogleLogin}
                disabled={loading}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition shadow-lg shadow-indigo-500/20 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading ? (
                  <SpinnerIcon className="w-4 h-4" />
                ) : (
                  <>
                    <LoginIcon className="w-4 h-4" />
                    <span>Masuk</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* ================= HERO SECTION ================= */}
      <header className="relative pt-24 pb-20 lg:pt-40 lg:pb-32 px-6 text-center">
        <div className="absolute top-0 left-0 w-full h-[800px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100/40 via-purple-50/20 to-transparent -z-10 pointer-events-none" />

        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-indigo-100 text-indigo-600 text-xs font-bold uppercase tracking-wider mb-8 shadow-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
            </span>
            AI-Powered Note-Taking App
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-slate-900 tracking-tight leading-[1.15] mb-8">
            Kelola Catatan Belajar <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
              Jauh Lebih Cerdas.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            MemoRecall adalah <b>aplikasi catatan pintar</b> yang menggabungkan
            AI Summary dengan metode sains memori. Ubah materi pelajaran Anda
            menjadi pengetahuan jangka panjang secara otomatis.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="group px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-lg font-bold transition-all shadow-xl shadow-indigo-500/30 hover:-translate-y-1 flex items-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed min-w-[200px] justify-center"
            >
              {loading ? (
                <span>Menghubungkan...</span>
              ) : (
                <>
                  <GoogleIcon className="w-5 h-5 bg-white rounded-full p-0.5" />
                  <span>Mulai Mencatat</span>
                  <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
            <button
              onClick={() => scrollTo("method")}
              className="px-8 py-4 bg-white text-slate-700 font-bold rounded-full border border-slate-200 hover:bg-slate-50 transition min-w-[200px]"
            >
              Lihat Cara Kerja
            </button>
          </div>
        </div>
      </header>

      {/* ================= FEATURES SECTION ================= */}
      <section
        id="features"
        className="w-full py-24 bg-white border-t border-slate-100 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-slate-50 to-transparent opacity-50 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">
              Fitur Cerdas untuk Hasil Maksimal
            </h2>
            <p className="text-slate-500 text-lg">
              Solusi lengkap untuk menyimpan materi, merangkum dokumen, hingga
              menguji ingatan Anda dengan dukungan AI terbaru.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <FeatureCard
              icon={<SparklesIcon />}
              color="bg-blue-100 text-blue-600"
              title="AI Summary"
              desc="Ubah catatan panjang jadi ringkasan padat dalam hitungan detik. Hemat waktu bacamu hingga 80%."
            />
            <FeatureCard
              icon={<CardsIcon />}
              color="bg-orange-100 text-orange-600"
              title="Flashcard"
              desc="Hafalkan poin penting dengan metode kartu bolak-balik. Cepat, praktis, dan efektif untuk recall otomatis."
            />
            <FeatureCard
              icon={<LightningIcon />}
              color="bg-rose-100 text-rose-600"
              title="Rapid Fire"
              desc="Latih refleks otakmu! Kuis cepat 30 detik untuk menguji seberapa kuat ingatanmu di bawah tekanan."
            />
            <FeatureCard
              icon={<ChatIcon />}
              color="bg-purple-100 text-purple-600"
              title="Teach AI"
              desc="Uji pemahamanmu dengan teknik Feynman. Jelaskan materi ke AI dengan bahasa simpel untuk membuktikan penguasaanmu."
            />
            <FeatureCard
              icon={<CheckListIcon />}
              color="bg-green-100 text-green-600"
              title="Tes Pemahaman"
              desc="Evaluasi mendalam model essay. Jelaskan konsep dengan kata-katamu sendiri dan dapatkan feedback AI."
            />
            <FeatureCard
              icon={<ReflectionIcon />}
              color="bg-teal-100 text-teal-600"
              title="Jeda Refleksi"
              desc="Analisis kekuatan dan kelemahan belajar Anda. Dapatkan saran strategi belajar selanjutnya berbasis data kognitif."
            />
            <FeatureCard
              icon={<CurveIcon />}
              color="bg-pink-100 text-pink-600"
              title="Forgetting Curve"
              desc="Algoritma pintar yang memberitahu KAPAN harus review materi sebelum ingatanmu pudar dari memori."
            />
            <FeatureCard
              icon={<ChartIcon />}
              color="bg-indigo-100 text-indigo-600"
              title="Progress Analytics"
              desc="Pantau grafik belajarmu. Lihat datanya, rasakan peningkatan penguasaan materi Anda setiap hari."
            />
          </div>
        </div>
      </section>

      {/* ================= METHOD SECTION ================= */}
      <section id="method" className="w-full py-24 bg-slate-50 relative">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="order-2 md:order-1 relative">
              <div className="aspect-video bg-white rounded-3xl shadow-2xl border border-slate-100 p-8 relative overflow-hidden group">
                <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]"></div>
                <svg
                  className="w-full h-full absolute inset-0"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,10 Q30,80 100,90"
                    fill="none"
                    stroke="#f87171"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M0,10 Q30,30 100,20"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                    strokeDasharray="4 4"
                  />
                </svg>
                <div className="absolute bottom-4 left-4 text-[10px] font-bold text-red-500 bg-red-50 px-2 py-1 rounded uppercase tracking-wider">
                  Tanpa Sistem Review
                </div>
                <div className="absolute top-10 right-4 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded uppercase tracking-wider">
                  Dengan MemoRecall
                </div>
              </div>
              <div className="absolute -z-10 -bottom-10 -left-10 w-40 h-40 bg-indigo-200 rounded-full blur-3xl opacity-50"></div>
            </div>

            <div className="order-1 md:order-2 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider">
                Note-Taking Science
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                Ubah Catatan Menjadi{" "}
                <span className="text-indigo-600">Ingatan Permanen</span>
              </h2>
              <p className="text-slate-600 text-lg leading-relaxed">
                Menulis catatan saja tidak cukup. Tanpa sistem review yang
                tepat, <b>70% materi pelajaran baru</b> akan hilang dari ingatan
                dalam 24 jam.
              </p>
              <p className="text-slate-600 text-lg leading-relaxed">
                MemoRecall memantau setiap catatan Anda dan menggunakan
                algoritma <i>Spaced Repetition</i> untuk mengingatkan kapan
                waktu terbaik untuk meninjau kembali materi.
              </p>

              <div className="pt-4">
                <button
                  onClick={handleGoogleLogin}
                  className="text-indigo-600 font-bold hover:text-indigo-800 flex items-center gap-2 group transition-all"
                >
                  Mulai Buat Catatan Pertama{" "}
                  <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// ================= UI COMPONENTS =================

function FeatureCard({ icon, color, title, desc }) {
  return (
    <div className="group p-8 rounded-3xl bg-slate-50 hover:bg-white border border-transparent hover:border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
      <div
        className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${color} transition-transform group-hover:scale-110 shadow-sm flex-shrink-0`}
      >
        {icon}
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
      <p className="text-slate-600 text-base leading-relaxed flex-1">{desc}</p>
    </div>
  );
}

// ================= ICONS (SVG) =================

const SparklesIcon = ({ className = "w-6 h-6" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
    />
  </svg>
);

const CheckListIcon = ({ className = "w-6 h-6" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
    />
  </svg>
);

const CardsIcon = ({ className = "w-6 h-6" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
    />
  </svg>
);

const ChatIcon = ({ className = "w-6 h-6" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
    />
  </svg>
);

const CurveIcon = ({ className = "w-6 h-6" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
    />
  </svg>
);

const ChartIcon = ({ className = "w-6 h-6" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
    />
  </svg>
);

const LightningIcon = ({ className = "w-6 h-6" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M13 10V3L4 14h7v7l9-11h-7z"
    />
  </svg>
);

const ReflectionIcon = ({ className = "w-6 h-6" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3M3.343 15.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
    />
  </svg>
);

const MethodIcon = ({ className = "w-4 h-4" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
    />
  </svg>
);

const LoginIcon = ({ className = "w-4 h-4" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
    />
  </svg>
);

const GoogleIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

const ArrowRightIcon = ({ className }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M14 5l7 7m0 0l-7 7m7-7H3"
    />
  </svg>
);

const SpinnerIcon = ({ className }) => (
  <svg
    className={`animate-spin ${className}`}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    ></circle>
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    ></path>
  </svg>
);
