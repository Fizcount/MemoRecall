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
    // Gunakan overflow-x-hidden untuk mencegah scroll horizontal tak diinginkan
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-indigo-100 selection:text-indigo-700 overflow-x-hidden">
      {/* ================= NAVBAR ================= */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-white/80 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <img src={logoSVG} alt="Logo" className="w-8 h-8" />
            <span className="text-xl font-bold text-slate-900 tracking-tight">
              MemoRecall
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <button
              onClick={() => scrollTo("features")}
              className="hover:text-indigo-600 transition"
            >
              Fitur
            </button>
            <button
              onClick={() => scrollTo("method")}
              className="hover:text-indigo-600 transition"
            >
              Metode
            </button>
          </div>

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-full text-sm font-bold transition shadow-lg shadow-slate-900/20 active:scale-95 disabled:opacity-70"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </div>
      </nav>

      {/* ================= HERO SECTION ================= */}
      <header className="relative pt-40 pb-24 lg:pt-52 lg:pb-40 px-6 text-center">
        {/* Background Gradients Full Width */}
        <div className="absolute top-0 left-0 w-full h-[800px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100/40 via-purple-50/20 to-transparent -z-10 pointer-events-none" />

        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-indigo-100 text-indigo-600 text-xs font-bold uppercase tracking-wider mb-8 shadow-sm animate-fade-in-up">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
            </span>
            AI-Powered Learning
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-slate-900 tracking-tight leading-[1.15] mb-8">
            Belajar Lebih Cerdas, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
              Bukan Lebih Keras.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            Gabungkan kekuatan <b>AI Summary</b> dengan algoritma{" "}
            <b>Spaced Repetition</b>. Ubah catatan kuliah menjadi ingatan jangka
            panjang secara otomatis.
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
                  <span>Mulai Belajar</span>
                  <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
            <button
              onClick={() => scrollTo("method")}
              className="px-8 py-4 bg-white text-slate-700 font-bold rounded-full border border-slate-200 hover:bg-slate-50 transition min-w-[200px]"
            >
              Pelajari Metode
            </button>
          </div>
        </div>
      </header>

      {/* ================= FEATURES SECTION (FIX GAP) ================= */}
      {/* Section ini W-FULL dan punya background sendiri */}
      <section
        id="features"
        className="w-full py-24 bg-white border-t border-slate-100 relative overflow-hidden"
      >
        {/* Dekorasi Background Halus */}
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-slate-50 to-transparent opacity-50 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">
              Fitur Cerdas untuk Otak Cerdas
            </h2>
            <p className="text-slate-500 text-lg">
              Semua alat yang kamu butuhkan untuk menguasai materi, dari
              ringkasan kilat hingga pengujian mendalam.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={<SparklesIcon />}
              color="bg-amber-100 text-amber-600"
              title="AI Summary"
              desc="Tempel materi panjang, AI akan membuatkan ringkasan padat dalam hitungan detik."
            />
            <FeatureCard
              icon={<CardsIcon />}
              color="bg-indigo-100 text-indigo-600"
              title="Flashcard Otomatis"
              desc="Ubah catatan menjadi kartu hafalan interaktif secara instan tanpa mengetik ulang."
            />
            <FeatureCard
              icon={<LightningIcon />}
              color="bg-rose-100 text-rose-600"
              title="Rapid Fire"
              desc="Mode kuis cepat bertekanan tinggi untuk melatih refleks ingatan di bawah tekanan."
            />
            <FeatureCard
              icon={<ChatIcon />}
              color="bg-purple-100 text-purple-600"
              title="Teach AI (Feynman)"
              desc="Uji pemahamanmu dengan mencoba 'mengajar' AI layaknya seorang guru."
            />
          </div>
        </div>
      </section>

      {/* ================= METHOD SECTION (ADDED) ================= */}
      <section id="method" className="w-full py-24 bg-slate-50 relative">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="order-2 md:order-1 relative">
              {/* Visualisasi Abstrak Kurva Lupa */}
              <div className="aspect-video bg-white rounded-3xl shadow-2xl border border-slate-100 p-8 relative overflow-hidden group">
                <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]"></div>
                {/* Garis Merah (Lupa) */}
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
                <div className="absolute bottom-4 left-4 text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded">
                  Tanpa Review
                </div>
                <div className="absolute top-10 right-4 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                  Dengan MemoRecall
                </div>
              </div>
              {/* Decorative Blob */}
              <div className="absolute -z-10 -bottom-10 -left-10 w-40 h-40 bg-indigo-200 rounded-full blur-3xl opacity-50"></div>
            </div>

            <div className="order-1 md:order-2 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider">
                The Science
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                Lawan{" "}
                <span className="text-indigo-600">The Forgetting Curve</span>
              </h2>
              <p className="text-slate-600 text-lg leading-relaxed">
                Otak manusia didesain untuk melupakan. Tanpa pengulangan,{" "}
                <b>70% informasi baru hilang</b> dalam 24 jam.
              </p>
              <p className="text-slate-600 text-lg leading-relaxed">
                MemoRecall menggunakan algoritma <i>Spaced Repetition</i> untuk
                menjadwalkan review materi tepat saat Anda hampir melupakannya.
                Efisiensi maksimal, usaha minimal.
              </p>

              <div className="pt-4">
                <button
                  onClick={handleGoogleLogin}
                  className="text-indigo-600 font-bold hover:text-indigo-800 flex items-center gap-2 group"
                >
                  Mulai Praktik Sekarang{" "}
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

// ================= UI COMPONENTS & ICONS =================

function FeatureCard({ icon, color, title, desc }) {
  return (
    <div className="group p-8 rounded-3xl bg-slate-50 hover:bg-white border border-transparent hover:border-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      {/* Icon dengan Background Circle */}
      <div
        className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${color} transition-transform group-hover:scale-110 shadow-sm`}
      >
        {icon}
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
      <p className="text-slate-600 text-base leading-relaxed">{desc}</p>
    </div>
  );
}

// Icons (Simple SVG)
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
const SparklesIcon = () => (
  <svg
    className="w-7 h-7"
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
const CardsIcon = () => (
  <svg
    className="w-7 h-7"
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
const LightningIcon = () => (
  <svg
    className="w-7 h-7"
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
const ChatIcon = () => (
  <svg
    className="w-7 h-7"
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
