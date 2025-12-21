import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  // Saat Firebase masih ngecek session
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Checking session...
      </div>
    );
  }

  // Belum login → lempar ke login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Sudah login → izinkan akses halaman
  return children;
}
