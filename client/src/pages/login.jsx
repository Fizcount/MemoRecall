import { useState } from "react";
import { loginWithGoogle } from "../services/auth";
import { useNavigate } from "react-router-dom";

// SVG logo
import logoSVG from "../assets/logo.svg?raw";

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleGoogle = async () => {
    try {
      setLoading(true);
      await loginWithGoogle();
      navigate("/", { replace: true });
    } catch (err) {
      console.error(err);
      alert("Login gagal, coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="
    fixed inset-0
    w-screen h-screen
    overflow-hidden
    flex items-center justify-center
    bg-gradient-to-br from-indigo-200 via-pink-100 to-indigo-100
  "
    >
      {/* ===== FLOATING BACKGROUND ===== */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-400/40 rounded-full blur-3xl animate-floatSlow" />
      <div className="absolute top-1/3 -right-32 w-96 h-96 bg-pink-400/40 rounded-full blur-3xl animate-float" />
      <div className="absolute -bottom-32 left-1/4 w-96 h-96 bg-purple-300/40 rounded-full blur-3xl animate-floatSlower" />

      {/* ===== LOGIN CARD ===== */}
      <div
        className="
          relative z-10 w-full max-w-md
          bg-white/70 backdrop-blur-2xl
          border border-white/40
          rounded-3xl p-8 sm:p-10
          shadow-[0_25px_80px_rgba(0,0,0,0.18)]
          animate-cardIn
        "
      >
        {/* LOGO */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-14 h-14 mb-3"
            dangerouslySetInnerHTML={{ __html: logoSVG }}
          />
          <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 tracking-wide">
            MemoRecall
          </h1>
          <p className="text-sm text-gray-600 mt-1 text-center">
            Belajar lebih efektif dengan AI & active recall
          </p>
        </div>

        {/* DIVIDER */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-gray-300/50" />
          <span className="text-xs text-gray-500 tracking-wide">SIGN IN</span>
          <div className="flex-1 h-px bg-gray-300/50" />
        </div>

        {/* GOOGLE BUTTON */}
        <button
          onClick={handleGoogle}
          disabled={loading}
          className="
            w-full flex items-center justify-center gap-3
            px-4 py-3 sm:py-3.5 rounded-xl
            bg-white text-gray-800
            border border-gray-200
            shadow-md hover:shadow-lg
            transition-all duration-200
            active:scale-95
            disabled:opacity-60 disabled:cursor-not-allowed
          "
        >
          {!loading ? (
            <>
              <img
                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                alt="Google"
                className="w-5 h-5"
              />
              <span className="font-medium text-sm sm:text-base">
                Masuk dengan Google
              </span>
            </>
          ) : (
            <span className="animate-pulse text-sm">Menghubungkan akun…</span>
          )}
        </button>

        {/* INFO */}
        <p className="text-xs text-gray-500 text-center mt-6 leading-relaxed">
          Dengan masuk, kamu menyetujui autentikasi menggunakan akun Google.
          Kami tidak menyimpan password kamu.
        </p>
      </div>

      {/* ===== KEYFRAMES ===== */}
      <style>{`
        @keyframes cardIn {
          0% {
            opacity: 0;
            transform: translateY(30px) scale(0.96);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes float {
          0% { transform: translateY(0); }
          50% { transform: translateY(-18px); }
          100% { transform: translateY(0); }
        }

        @keyframes floatSlow {
          0% { transform: translateY(0); }
          50% { transform: translateY(-28px); }
          100% { transform: translateY(0); }
        }

        @keyframes floatSlower {
          0% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
          100% { transform: translateY(0); }
        }

        .animate-cardIn {
          animation: cardIn 0.7s ease both;
        }

        .animate-float {
          animation: float 7s ease-in-out infinite;
        }

        .animate-floatSlow {
          animation: floatSlow 10s ease-in-out infinite;
        }

        .animate-floatSlower {
          animation: floatSlower 14s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
