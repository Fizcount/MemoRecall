// src/components/GamificationWidget.jsx

const DEFAULT_BADGES = [
  {
    id: "badge-pemula-konsisten",
    title: "Pemula Konsisten",
    description: "Selesaikan sesi belajar selama 3 hari berturut-turut.",
    unlocked: true,
    icon: "🌱",
  },
  {
    id: "badge-active-recall-pro",
    title: "Active Recall Pro",
    description: "Selesaikan 10 kuis atau tes pemahaman tanpa membuka catatan.",
    unlocked: true,
    icon: "⚡",
  },
  {
    id: "badge-master-sm2",
    title: "Master SM-2",
    description: "Pertahankan streak 14 hari dengan nilai kualitas q ≥ 4.",
    unlocked: false,
    icon: "🏆",
  },
];

export default function GamificationWidget({
  xp = 420,
  nextLevelXp = 600,
  streak = 5,
  badges = DEFAULT_BADGES,
}) {
  const safeXp = Math.max(0, Number(xp) || 0);
  const safeNextLevelXp = Math.max(1, Number(nextLevelXp) || 200);
  const safeStreak = Math.max(0, Number(streak) || 0);
  const safeBadges = Array.isArray(badges) ? badges : DEFAULT_BADGES;

  const level = Math.floor(safeXp / 200) + 1;
  const progressPercent = Math.min(
    100,
    Math.round((safeXp / safeNextLevelXp) * 100)
  );
  const unlockedCount = safeBadges.filter((b) => b.unlocked).length;

  return (
    <section
      aria-label="Widget Gamifikasi XP, Streak, dan Badge"
      className="w-full rounded-3xl bg-white/60 backdrop-blur-xl border border-white/60 shadow-lg p-5 sm:p-6 space-y-6"
    >
      {/* Baris Atas: Level + Streak Aktif */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex flex-col items-center justify-center shadow-md flex-shrink-0">
            <span className="text-[9px] font-bold uppercase tracking-wider opacity-85 leading-none">
              Lv
            </span>
            <span className="text-xl font-extrabold leading-tight">
              {level}
            </span>
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-gray-800 leading-tight">
              Level {level} • Pembelajar Aktif
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {safeXp} / {safeNextLevelXp} XP menuju Level {level + 1}
            </p>
          </div>
        </div>

        {/* Kartu Streak Aktif */}
        <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md self-start sm:self-auto">
          <FlameIcon className="w-5 h-5 flex-shrink-0" />
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider opacity-90 leading-none">
              Streak Aktif
            </div>
            <div className="text-base font-extrabold leading-tight mt-0.5">
              {safeStreak} Hari
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar XP */}
      <div className="rounded-2xl bg-white/70 border border-white/80 p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-gray-700">Progres XP</span>
          <span className="text-indigo-700">{progressPercent}%</span>
        </div>

        <div
          role="progressbar"
          aria-label="Progres XP menuju level berikutnya"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-3 w-full rounded-full bg-gray-200/80 overflow-hidden"
        >
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              progressPercent >= 100
                ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                : "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <p className="text-[11px] text-gray-500">
          {progressPercent >= 100
            ? "Target XP tercapai! Siap naik ke level berikutnya."
            : `Kumpulkan ${Math.max(0, safeNextLevelXp - safeXp)} XP lagi untuk naik ke Level ${level + 1}.`}
        </p>
      </div>

      {/* Daftar Badge Pencapaian */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-gray-800">Badge Pencapaian</h4>
          <span className="text-xs font-semibold text-gray-500 bg-white/70 border border-gray-200/80 px-2.5 py-0.5 rounded-full">
            {unlockedCount} / {safeBadges.length} Terbuka
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {safeBadges.map((badge, idx) => {
            const isUnlocked = Boolean(badge.unlocked);
            return (
              <div
                key={badge.id || `${badge.title}-${idx}`}
                aria-label={`${badge.title} - ${isUnlocked ? "Terbuka" : "Terkunci"}`}
                className={`rounded-2xl p-4 border transition-all flex flex-col justify-between gap-3 ${
                  isUnlocked
                    ? "bg-white/85 border-indigo-200/80 shadow-sm"
                    : "bg-gray-100/70 border-gray-200/80 opacity-75"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-inner ${
                      isUnlocked
                        ? "bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100"
                        : "bg-gray-200/80 grayscale"
                    }`}
                  >
                    {badge.icon || (isUnlocked ? "🏅" : "🔒")}
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      isUnlocked
                        ? "bg-emerald-100 text-emerald-700 border border-emerald-200/80"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {isUnlocked ? "Terbuka" : "Terkunci"}
                  </span>
                </div>

                <div>
                  <div
                    className={`text-sm font-bold leading-snug ${
                      isUnlocked ? "text-gray-800" : "text-gray-500"
                    }`}
                  >
                    {badge.title}
                  </div>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ================= ICONS (SVG) ================= */
const FlameIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z" />
  </svg>
);
