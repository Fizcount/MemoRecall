// src/pages/Login.jsx
import { loginWithGoogle } from "../services/auth";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const handleGoogle = async () => {
    try {
      await loginWithGoogle();
      navigate("/");
    } catch (err) {
      console.error(err);
      alert("Login gagal");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-sm text-center">
        <h1 className="text-2xl font-semibold text-indigo-600 mb-4">
          Login ke MemoRecall
        </h1>

        <button
          onClick={handleGoogle}
          className="w-full py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg active:scale-95 transition"
        >
          Login Dengan Google
        </button>
      </div>
    </div>
  );
}
