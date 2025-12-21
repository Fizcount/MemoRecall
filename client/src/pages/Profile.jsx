import { useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import { logout } from "../services/auth";
import { db } from "../services/firebaseConfig";
import { collection, getDocs } from "firebase/firestore";

export default function Profile() {
  const { user, loading } = useAuth();
  const [stats, setStats] = useState({
    notes: 0,
    tests: 0,
    avgScore: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  // ===============================
  // FETCH STATISTIK DARI FIRESTORE
  // ===============================
  useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      try {
        const snap = await getDocs(collection(db, "notes"));
        const notes = snap.docs.map((d) => d.data());

        let totalTests = 0;
        let totalScore = 0;

        notes.forEach((n) => {
          if (Array.isArray(n.understandingTests)) {
            n.understandingTests.forEach((t) => {
              totalTests++;
              totalScore += t.result?.score || 0;
            });
          }
        });

        setStats({
          notes: notes.length,
          tests: totalTests,
          avgScore: totalTests > 0 ? Math.round(totalScore / totalTests) : 0,
        });
      } catch (err) {
        console.error("Gagal ambil statistik:", err);
      } finally {
        setLoadingStats(false);
      }
    };

    fetchStats();
  }, [user]);

  if (loading) {
    return (
      <div className="max-w-xl mx-auto p-6 text-center text-gray-500">
        Memuat profil...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto p-6 text-center text-gray-500">
        User tidak ditemukan.
      </div>
    );
  }

  const handleLogout = async () => {
    if (!confirm("Yakin ingin logout?")) return;
    await logout();
  };

  const provider = user.providerData?.[0]?.providerId || "-";

  return (
    <div className="max-w-xl mx-auto bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-white/40">
      <h2 className="text-2xl font-semibold text-gray-900 mb-5">Profil Akun</h2>

      {/* ================= USER INFO ================= */}
      <div className="flex items-center gap-4">
        <img
          src={user.photoURL || "/avatar-default.png"}
          alt="Foto profil"
          className="w-16 h-16 rounded-full object-cover bg-gray-100 border"
        />

        <div>
          <div className="font-medium text-gray-900">
            {user.displayName || "User"}
          </div>
          <div className="text-sm text-gray-600">{user.email}</div>
        </div>
      </div>

      {/* DETAIL AKUN */}
      <div className="mt-4 text-sm text-gray-700 space-y-1">
        <div>
          <b>User ID:</b> <span className="font-mono text-xs">{user.uid}</span>
        </div>
        <div>
          <b>Provider:</b> {provider}
        </div>
        <div>
          <b>Email Verified:</b> {user.emailVerified ? "Ya" : "Belum"}
        </div>
      </div>

      {/* ================= STATISTIK ================= */}
      <div className="mt-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">
          Statistik Belajar
        </h3>

        {loadingStats ? (
          <div className="text-sm text-gray-500">Memuat statistik...</div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            <StatBox label="Catatan" value={stats.notes} />
            <StatBox label="Tes" value={stats.tests} />
            <StatBox label="Avg Score" value={`${stats.avgScore}%`} />
          </div>
        )}
      </div>

      {/* ================= ACTION ================= */}
      <div className="mt-8 border-t pt-4">
        <button
          onClick={handleLogout}
          className="
            w-full px-4 py-2
            rounded-lg bg-red-600 text-white
            hover:bg-red-700 active:scale-95 transition
          "
        >
          Logout
        </button>
      </div>
    </div>
  );
}

/* ================= COMPONENT KECIL ================= */
function StatBox({ label, value }) {
  return (
    <div className="bg-white rounded-xl p-3 text-center shadow-sm border">
      <div className="text-xl font-bold text-gray-900">{value}</div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  );
}
