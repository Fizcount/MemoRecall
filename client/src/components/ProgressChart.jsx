// src/components/ProgressChart.jsx
import React, { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function ProgressChart({ tests = [], note }) {
  /* ================= DATA PREPARATION ================= */

  // 1. DATA SKOR TES
  const performanceData = useMemo(() => {
    if (!tests || tests.length === 0) return [];

    const sorted = [...tests].sort(
      (a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0),
    );

    return sorted.map((t) => {
      const createdAt = t?.createdAt ? new Date(t.createdAt) : new Date();
      const score = Number(t?.result?.score) || 0;

      return {
        name: createdAt.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
        }),
        fullDate: createdAt.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
        score,
      };
    });
  }, [tests]);

  // 2. RATA-RATA SKOR
  const avgScore = useMemo(() => {
    if (!performanceData.length) return 0;

    const total = performanceData.reduce(
      (sum, item) => sum + (Number(item.score) || 0),
      0,
    );

    return Math.round(total / performanceData.length);
  }, [performanceData]);

  // 3. DATA FORGETTING CURVE
  const forgettingData = useMemo(() => {
    if (!note?.intervalDays) return [];

    const interval = Number(note.intervalDays) || 1;
    const maxDays = Math.max(14, interval * 2);

    const points = [];
    for (let d = 0; d <= maxDays; d++) {
      const decayFactor = interval * 1.6;
      const retention = Math.exp(-d / decayFactor);

      points.push({
        day: `H+${d}`,
        retention: Math.max(0, Math.min(100, Math.round(retention * 100))),
      });
    }

    return points;
  }, [note?.intervalDays]);

  // 4. NEXT REVIEW DATE (FIX ESLINT: WRAP INTO useMemo)
  const nextReviewDate = useMemo(() => {
    if (!note?.nextReviewAt) return null;
    return new Date(note.nextReviewAt);
  }, [note?.nextReviewAt]);

  // 5. REVIEW STATUS
  const reviewStatus = useMemo(() => {
    if (!nextReviewDate) return null;

    const now = new Date();
    const diffMs = nextReviewDate - now;
    const diffHours = diffMs / (1000 * 60 * 60);

    if (diffHours < 0) {
      return {
        label: "Terlambat!",
        className: "bg-red-50 text-red-600 border border-red-100",
      };
    }

    if (diffHours <= 12) {
      return {
        label: "Hampir Waktunya",
        className: "bg-yellow-50 text-yellow-700 border border-yellow-100",
      };
    }

    return {
      label: "Aman",
      className: "bg-green-50 text-green-600 border border-green-100",
    };
  }, [nextReviewDate]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* === KARTU 1: FORGETTING CURVE === */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span className="w-2 h-6 bg-indigo-500 rounded-full"></span>
              Kekuatan Ingatan
            </h3>
            <p className="text-xs text-gray-500 mt-1 ml-4">
              Estimasi retensi memori (Ebbinghaus sederhana)
            </p>
          </div>

          {reviewStatus && (
            <div
              className={`px-3 py-1 rounded-full text-xs font-semibold ${reviewStatus.className}`}
            >
              {reviewStatus.label}
            </div>
          )}
        </div>

        <div className="w-full">
          {forgettingData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={forgettingData}>
                <defs>
                  <linearGradient
                    id="colorRetention"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f3f4f6"
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 10 }}
                />
                <YAxis hide domain={[0, 100]} />

                <Tooltip content={<CustomTooltip />} />

                <Area
                  type="monotone"
                  dataKey="retention"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorRetention)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex flex-col items-center justify-center text-center text-gray-400 p-4 border-2 border-dashed border-gray-100 rounded-2xl">
              <BrainIcon className="w-8 h-8 mb-2 text-gray-300" />
              <p className="text-sm">
                Kerjakan satu tes dulu untuk kurva retensi.
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-4">
          <div>
            <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
              Review Berikutnya
            </div>
            <div className="text-sm font-semibold mt-0.5 text-gray-800">
              {nextReviewDate
                ? nextReviewDate.toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "-"}
            </div>
          </div>

          <div>
            <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
              Interval
            </div>
            <div className="text-sm font-semibold text-gray-800 mt-0.5">
              {note?.intervalDays ? `${note.intervalDays} Hari` : "Baru"}
            </div>
          </div>
        </div>
      </div>

      {/* === KARTU 2: RIWAYAT SKOR === */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
              Riwayat Skor
            </h3>
            <p className="text-xs text-gray-500 mt-1 ml-4">
              Perkembangan nilai tes pemahaman
            </p>
          </div>

          {performanceData.length > 0 && (
            <div className="text-right">
              <span className="block text-2xl font-bold text-emerald-600">
                {avgScore}%
              </span>
              <span className="text-[10px] text-gray-400 uppercase font-bold">
                Rata-rata
              </span>
            </div>
          )}
        </div>

        <div className="w-full">
          {performanceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={performanceData}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f3f4f6"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 10 }}
                />
                <YAxis hide domain={[0, 100]} />

                <Tooltip content={<CustomTooltip score />} />

                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorScore)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex flex-col items-center justify-center text-center text-gray-400 p-4 border-2 border-dashed border-gray-100 rounded-2xl">
              <ChartBarIcon className="w-8 h-8 mb-2 text-gray-300" />
              <p className="text-sm">Belum ada tes yang dikerjakan.</p>
            </div>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-400 text-center italic">
          Konsistensi adalah kunci ingatan jangka panjang.
        </div>
      </div>
    </div>
  );
}

/* ================= ICONS (SVG) ================= */

const BrainIcon = ({ className }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3M3.343 15.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
    />
  </svg>
);

const ChartBarIcon = ({ className }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
    />
  </svg>
);

/* ================= CUSTOM TOOLTIP ================= */

function CustomTooltip({ active, payload, label, score }) {
  if (active && payload && payload.length) {
    const val = payload[0]?.value ?? 0;
    const fullDate = payload[0]?.payload?.fullDate;

    return (
      <div className="bg-white/90 backdrop-blur-sm p-3 border border-gray-100 rounded-xl shadow-lg text-sm">
        <p className="font-bold text-gray-800 mb-1">{label}</p>

        <p
          className={`${
            score ? "text-emerald-600" : "text-indigo-600"
          } font-semibold`}
        >
          {score ? `Skor: ${val}%` : `Retensi: ${val}%`}
        </p>

        {score && fullDate && (
          <p className="text-[10px] text-gray-400 mt-1">{fullDate}</p>
        )}
      </div>
    );
  }

  return null;
}
