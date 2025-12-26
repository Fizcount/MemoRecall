import { useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import { logout } from "../services/auth";
import { db } from "../services/firebaseConfig";
import { collection, getDocs, query, where } from "firebase/firestore";

export default function Profile() {
  const { user, loading } = useAuth();

  const [stats, setStats] = useState({
    notes: 0,
    tests: 0,
    avgScore: 0,
    lastActivity: null,
  });

  const [loadingStats, setLoadingStats] = useState(true);
  const [copied, setCopied] = useState(false);

  /* ================= FETCH STATS ================= */
  useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      setLoadingStats(true);
      try {
        console.log("🔍 Memulai fetch data untuk user:", user.uid);

        // 1. Referensi ke collection
        const notesRef = collection(db, "notes");

        // 2. Coba ambil data yang SPESIFIK punya user ini
        const qUser = query(notesRef, where("userId", "==", user.uid));
        const snapUser = await getDocs(qUser);

        let finalNotes = [];

        if (!snapUser.empty) {
          // KASUS A: User sudah punya data baru yang ada userId-nya
          console.log("✅ Ditemukan data spesifik user:", snapUser.size);
          finalNotes = snapUser.docs.map((d) => d.data());
        } else {
          // KASUS B: Data lama belum ada userId (FALLBACK)
          // Kita ambil SEMUA notes untuk sementara biar tidak 0
          console.warn(
            "⚠️ Data user kosong, mencoba ambil SEMUA data (Legacy mode)..."
          );
          const snapAll = await getDocs(notesRef);

          // Kita anggap semua data lama adalah milik user ini (karena ini personal project)
          finalNotes = snapAll.docs.map((d) => d.data());
          console.log("✅ Data legacy diambil:", finalNotes.length);
        }

        // 3. Hitung Statistik
        let totalTests = 0;
        let totalScore = 0;
        let lastActivity = null; // Timestamp angka

        finalNotes.forEach((n) => {
          // Cek tanggal buat note
          // Handle format Timestamp Firebase atau String biasa
          let noteTime = null;
          if (n.createdAt?.seconds) {
            noteTime = n.createdAt.seconds * 1000; // Convert Firebase Timestamp to JS ms
          } else if (n.createdAt) {
            noteTime = new Date(n.createdAt).getTime();
          }

          if (noteTime) {
            lastActivity = Math.max(lastActivity ?? 0, noteTime);
          }

          // Cek Tests
          if (Array.isArray(n.understandingTests)) {
            n.understandingTests.forEach((t) => {
              totalTests++;
              const score = parseInt(t.result?.score || 0);
              totalScore += score;

              // Cek tanggal tes
              let testTime = null;
              if (t.createdAt?.seconds) {
                testTime = t.createdAt.seconds * 1000;
              } else if (t.createdAt) {
                testTime = new Date(t.createdAt).getTime();
              }

              if (testTime) {
                lastActivity = Math.max(lastActivity ?? 0, testTime);
              }
            });
          }
        });

        console.log("📊 Hasil Hitungan:", {
          totalNotes: finalNotes.length,
          totalTests,
          avg: totalScore / totalTests,
        });

        setStats({
          notes: finalNotes.length,
          tests: totalTests,
          avgScore: totalTests > 0 ? Math.round(totalScore / totalTests) : 0,
          lastActivity: lastActivity, // Simpan dalam bentuk ms (number)
        });
      } catch (err) {
        console.error("❌ Error fetching stats:", err);
      } finally {
        setLoadingStats(false);
      }
    };

    fetchStats();
  }, [user]);

  // Fungsi Copy UID
  const handleCopyId = () => {
    if (user?.uid) {
      navigator.clipboard.writeText(user.uid);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleLogout = async () => {
    if (!confirm("Yakin ingin keluar dari akun?")) return;
    await logout();
  };

  // ================= RENDER: LOADING STATE (SKELETON) =================
  if (loading || loadingStats) {
    return <ProfileSkeleton />;
  }

  if (!user) return <div className="text-center p-10">User not found.</div>;

  return (
    <div className="max-w-2xl mx-auto">
      {/* CARD CONTAINER */}
      <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-xl border border-white/50 overflow-hidden relative">
        {/* === 1. DECORATIVE BANNER === */}
        <div className="h-32 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 relative">
          <div className="absolute inset-0 bg-black/10"></div>
        </div>

        <div className="px-6 pb-8 relative">
          {/* === 2. AVATAR & IDENTITY === */}
          <div className="flex flex-col items-center -mt-12 mb-6">
            <div className="relative group">
              <img
                src={
                  user.photoURL ||
                  `https://ui-avatars.com/api/?name=${user.email}&background=random`
                }
                alt="Profile"
                className="w-24 h-24 rounded-full border-4 border-white shadow-md object-cover bg-gray-200"
              />
              <div
                className="absolute bottom-1 right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-white"
                title="Online"
              ></div>
            </div>

            <h2 className="mt-3 text-2xl font-bold text-gray-800">
              {user.displayName || "Pengguna MemoRecall"}
            </h2>
            <p className="text-gray-500 text-sm">{user.email}</p>

            {/* Utility: Copy ID */}
            <button
              onClick={handleCopyId}
              className="mt-2 flex items-center gap-1.5 px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-xs text-gray-600 transition"
            >
              <span className="opacity-70">UID:</span>
              <span className="font-mono">{user.uid.slice(0, 6)}...</span>
              {copied ? (
                <span className="text-green-600 font-bold ml-1">✓</span>
              ) : (
                <svg
                  className="w-3 h-3 ml-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
              )}
            </button>
          </div>

          {/* === 3. STATISTICS GRID === */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <StatCard
              label="Total Catatan"
              value={stats.notes}
              icon={<NoteIcon />}
              color="bg-blue-50 text-blue-600"
            />
            <StatCard
              label="Tes Selesai"
              value={stats.tests}
              icon={<CheckIcon />}
              color="bg-green-50 text-green-600"
            />
            <StatCard
              label="Rata-rata Skor"
              value={`${stats.avgScore}%`}
              icon={<ChartIcon />}
              color="bg-purple-50 text-purple-600"
            />
          </div>

          {/* === 4. DETAIL SECTION === */}
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-xl p-4 flex items-center justify-between border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg shadow-sm text-gray-400">
                  <ClockIcon />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                    Aktivitas Terakhir
                  </p>
                  <p className="text-sm font-semibold text-gray-800">
                    {stats.lastActivity
                      ? new Date(stats.lastActivity).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })
                      : "Belum ada aktivitas"}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 flex items-center justify-between border border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg shadow-sm text-gray-400">
                  <CalendarIcon />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                    Bergabung Sejak
                  </p>
                  <p className="text-sm font-semibold text-gray-800">
                    {new Date(user.metadata.creationTime).toLocaleDateString(
                      "id-ID",
                      {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* === 5. ACTIONS === */}
          <div className="mt-8">
            <button
              onClick={handleLogout}
              className="w-full py-3 px-4 rounded-xl text-red-600 font-semibold bg-red-50 hover:bg-red-100 border border-red-100 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <LogoutIcon />
              Keluar Akun
            </button>
          </div>
        </div>
      </div>

      {/* Footer Text */}
      <p className="text-center text-xs text-gray-500 mt-6 opacity-60">
        MemoRecall ID: {user.uid}
      </p>
    </div>
  );
}

/* ================= COMPONENT: STAT CARD ================= */
function StatCard({ label, value, icon, color }) {
  return (
    <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className={`p-2 rounded-full mb-2 ${color}`}>{icon}</div>
      <span className="text-2xl font-bold text-gray-800">{value}</span>
      <span className="text-xs text-gray-500 font-medium text-center">
        {label}
      </span>
    </div>
  );
}

/* ================= COMPONENT: SKELETON LOADING ================= */
function ProfileSkeleton() {
  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-lg overflow-hidden animate-pulse">
      <div className="h-32 bg-gray-200"></div>
      <div className="px-6 pb-8 -mt-12 flex flex-col items-center">
        <div className="w-24 h-24 rounded-full bg-gray-300 border-4 border-white"></div>
        <div className="h-6 w-48 bg-gray-200 mt-4 rounded"></div>
        <div className="h-4 w-32 bg-gray-200 mt-2 rounded"></div>

        <div className="grid grid-cols-3 gap-4 w-full mt-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-2xl"></div>
          ))}
        </div>

        <div className="w-full space-y-3 mt-4">
          <div className="h-16 bg-gray-50 rounded-xl"></div>
          <div className="h-16 bg-gray-50 rounded-xl"></div>
        </div>
      </div>
    </div>
  );
}

/* ================= ICONS (SVG) ================= */
const NoteIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
);
const CheckIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);
const ChartIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
    />
  </svg>
);
const ClockIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);
const CalendarIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
    />
  </svg>
);
const LogoutIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
    />
  </svg>
);
