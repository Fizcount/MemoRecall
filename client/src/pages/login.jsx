// src/pages/login.jsx
import { useState } from "react";
import { loginWithGoogle } from "../services/auth";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

import logoSVG from "../assets/logo.svg";

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleGoogle = async () => {
    try {
      setLoading(true);
      await loginWithGoogle();
      navigate("/", { replace: true });
    } catch (err) {
      console.error(err);
      alert("Gagal login. Pastikan koneksi internet lancar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 w-screen h-screen overflow-hidden flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
      {/* ===== BACKGROUND DECORATION ===== */}
      <div className="absolute -top-20 -left-20 w-64 h-64 sm:w-96 sm:h-96 bg-indigo-300/30 rounded-full blur-[80px] sm:blur-[100px] animate-floatSlow mix-blend-multiply" />
      <div className="absolute top-1/2 -right-20 w-60 h-60 sm:w-80 sm:h-80 bg-purple-300/30 rounded-full blur-[80px] sm:blur-[100px] animate-float mix-blend-multiply" />
      <div className="absolute -bottom-32 left-1/3 w-64 h-64 sm:w-96 sm:h-96 bg-pink-300/30 rounded-full blur-[80px] sm:blur-[100px] animate-floatSlower mix-blend-multiply" />

      {/* ===== LOGIN CARD ===== */}
      <div
        className="
        relative z-10 w-full max-w-[340px] sm:max-w-[400px] mx-4 
        bg-white/60 backdrop-blur-xl border border-white/60 
        rounded-[1.5rem] sm:rounded-[2rem] 
        p-6 sm:p-10          /* <-- Padding Card diperkecil di mobile */
        shadow-2xl shadow-indigo-500/10 animate-cardIn 
        flex flex-col items-center
      "
      >
        {/* LOGO SECTION */}
        <div className="mb-6 sm:mb-10 text-center">
          {/* Logo Box: Ukuran di Mobile jadi w-14 (lebih kecil) */}
          <div
            className="
            inline-flex items-center justify-center 
            w-14 h-14 sm:w-20 sm:h-20 
            bg-white rounded-2xl sm:rounded-3xl shadow-lg shadow-indigo-100 
            mb-4 sm:mb-6 
            group hover:scale-110 hover:rotate-3 transition-all duration-500
          "
          >
            <img
              src={logoSVG}
              alt="MemoRecall Logo"
              className="w-7 h-7 sm:w-10 sm:h-10 object-contain"
            />
          </div>

          {/* Judul: Mobile text-2xl, Desktop text-4xl */}
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-1 sm:mb-2">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              MemoRecall
            </span>
          </h1>

          <p className="text-xs sm:text-base text-gray-500 font-medium px-2">
            Your Personal AI Learning Assistant
          </p>
        </div>

        {/* GOOGLE BUTTON */}
        <button
          onClick={handleGoogle}
          disabled={loading}
          className="
            w-full flex items-center justify-center gap-3
            px-4 py-3 sm:py-4 rounded-xl
            bg-white text-gray-700 font-bold text-sm sm:text-lg
            border border-gray-100
            shadow-lg shadow-indigo-100/50
            hover:shadow-xl hover:shadow-indigo-200/50 hover:border-indigo-200 hover:-translate-y-1
            transition-all duration-300
            active:scale-[0.98]
            disabled:opacity-70 disabled:cursor-not-allowed
            group whitespace-nowrap
          "
        >
          {!loading ? (
            <>
              <img
                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                alt="Google"
                className="w-5 h-5 sm:w-6 sm:h-6 group-hover:scale-110 transition-transform"
              />
              <span>Masuk dengan Google</span>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <svg
                className="animate-spin h-5 w-5 text-indigo-500"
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
              <span className="text-sm">Menghubungkan...</span>
            </div>
          )}
        </button>

        {/* LEGAL LINKS */}
        <div className="mt-5 sm:mt-8 text-center space-y-4">
          <p className="text-[10px] sm:text-xs text-gray-400 leading-relaxed px-2">
            Dengan masuk, Anda menyetujui <br className="hidden sm:block" />
            <a href="#" className="underline hover:text-indigo-500 transition">
              Syarat & Ketentuan
            </a>{" "}
            serta{" "}
            <a href="#" className="underline hover:text-indigo-500 transition">
              Kebijakan Privasi
            </a>{" "}
            kami.
          </p>
        </div>
      </div>

      {/* ===== ANIMATION STYLES ===== */}
      <style>{`
        @keyframes cardIn {
          0% { opacity: 0; transform: translateY(20px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-30px); }
        }
        @keyframes floatSlower {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-15px); }
        }
        .animate-cardIn { animation: cardIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-floatSlow { animation: floatSlow 8s ease-in-out infinite; }
        .animate-floatSlower { animation: floatSlower 10s ease-in-out infinite; }
      `}</style>
    </div>
  );
}
