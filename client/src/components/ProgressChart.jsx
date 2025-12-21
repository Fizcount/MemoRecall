// src/components/ProgressChart.jsx
import React, { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function ProgressChart({ tests = [], note }) {
  /* -----------------------------------------
      1. Grafik Kemajuan Tes Pemahaman
  ----------------------------------------- */
  const performanceData = useMemo(() => {
    if (!tests || tests.length === 0) return [];

    return tests.map((t, i) => ({
      index: i + 1,
      score: t?.result?.score ?? 0,
      date: new Date(t.createdAt).toLocaleDateString(),
    }));
  }, [tests]);

  /* -----------------------------------------
      2. Kurva Pelupaan Ebbinghaus
      (RESET setiap kali review)
  ----------------------------------------- */
  const forgettingData = useMemo(() => {
    if (!note?.lastReviewedAt || !note?.intervalDays) return [];

    const interval = note.intervalDays;

    const points = [];
    for (let d = 0; d <= 7; d++) {
      // Rumus Ebbinghaus: retention = e^(-t / S)
      const retention = Math.exp(-d / (interval * 1.4));

      points.push({
        day: `Hari ${d}`,
        retention: Math.round(retention * 100),
      });
    }
    return points;
  }, [note]);

  /* -----------------------------------------
      Info tampilan
  ----------------------------------------- */
  const nextReviewText = note?.nextReviewAt
    ? new Date(note.nextReviewAt).toLocaleString()
    : "Belum ada";

  const lastReviewText = note?.lastReviewedAt
    ? new Date(note.lastReviewedAt).toLocaleString()
    : "Belum pernah";

  const intervalText = note?.intervalDays
    ? `${note.intervalDays} hari`
    : "- hari";

  return (
    <div className="bg-indigo-50/30 border border-indigo-200 p-5 rounded-2xl shadow-sm mt-8">
      <h3 className="text-lg font-semibold text-indigo-700 mb-3">
        Kurva Pelupaan Adaptif (Ebbinghaus)
      </h3>

      {/* INFO */}
      <div className="text-sm mb-4">
        <p>
          <strong>Terakhir direview:</strong> {lastReviewText}
        </p>
        <p>
          <strong>Review berikutnya:</strong> {nextReviewText}
        </p>
        <p>
          <strong>Interval:</strong> {intervalText}
        </p>
      </div>

      {/* GRAFIK FORGETTING CURVE */}
      <div className="w-full min-h-[260px] h-[260px]">
        {forgettingData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forgettingData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
              <XAxis dataKey="day" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line
                dataKey="retention"
                stroke="#6366f1"
                strokeWidth={3}
                dot
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 italic">
            Belum cukup data untuk menampilkan kurva pelupaan.
          </p>
        )}
      </div>

      {/* GRAFIK PEMAHAMAN */}
      <h3 className="text-lg font-semibold text-green-700 mb-3 mt-6">
        Grafik Kemajuan Pemahaman
      </h3>

      <div className="w-full h-64">
        {performanceData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
              <XAxis dataKey="index" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line
                dataKey="score"
                stroke="#10b981"
                strokeWidth={3}
                dot
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 italic">Belum ada data tes pemahaman.</p>
        )}
      </div>
    </div>
  );
}
