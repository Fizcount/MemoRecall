// src/pages/login.jsx
import { useState } from "react";
import { loginWithGoogle } from "../services/auth";
import { useNavigate } from "react-router-dom";

// ✅ Import logo sebagai file (sama seperti App.jsx)
import logoSVG from "../assets/logo.svg";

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
        fixed inset-0 w-screen h-screen overflow-hidden
        flex items-center justify-center
        bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100
      "
    >
      {/* ===== BACKGROUND DECORATION ===== */}
      {/* Circle 1 */}
      <div className="absolute -top-20 -left-20 w-96 h-96 bg-indigo-300/30 rounded-full blur-[100px] animate-floatSlow mix-blend-multiply" />
      {/* Circle 2 */}
      <div className="absolute top-1/2 -right-20 w-80 h-80 bg-purple-300/30 rounded-full blur-[100px] animate-float mix-blend-multiply" />
      {/* Circle 3 */}
      <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-pink-300/30 rounded-full blur-[100px] animate-floatSlower mix-blend-multiply" />

      {/* ===== LOGIN CARD ===== */}
      <div
        className="
          relative z-10 w-full max-w-[400px] mx-4
          bg-white/60 backdrop-blur-xl
          border border-white/60
          rounded-[2rem] p-8 sm:p-10
          shadow-2xl shadow-indigo-500/10
          animate-cardIn
          flex flex-col items-center
        "
      >
        {/* LOGO SECTION */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-sm mb-4 group hover:scale-110 transition-transform duration-500">
            <img
              src={logoSVG}
              alt="MemoRecall Logo"
              className="w-10 h-10 object-contain"
            />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
            MemoRecall
          </h1>
          <p className="text-sm text-gray-500 mt-2 font-medium">
            Your Personal AI Learning Assistant
          </p>
        </div>

        {/* GOOGLE BUTTON */}
        <button
          onClick={handleGoogle}
          disabled={loading}
          className="
            w-full flex items-center justify-center gap-3
            px-4 py-3.5 rounded-xl
            bg-white text-gray-700 font-semibold
            border border-gray-200
            shadow-sm hover:shadow-md hover:border-indigo-200 hover:text-indigo-600
            transition-all duration-300
            active:scale-[0.98]
            disabled:opacity-70 disabled:cursor-not-allowed
            group
          "
        >
          {!loading ? (
            <>
              <img
                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                alt="Google"
                className="w-5 h-5 group-hover:scale-110 transition-transform"
              />
              <span>Lanjutkan dengan Google</span>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <svg
                className="animate-spin h-4 w-4 text-indigo-500"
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

        {/* FOOTER TEXT */}
        <p className="text-xs text-gray-400 text-center mt-8 px-4 leading-relaxed">
          Dengan masuk, Anda menyetujui penggunaan cookie untuk sesi login.
        </p>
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
