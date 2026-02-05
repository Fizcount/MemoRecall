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
  
  // 1. Data Skor Tes
  const performanceData = useMemo(() => {
    if (!tests || tests.length === 0) return [];
    return tests.map((t, i) => ({
      name: `Tes ${i + 1}`,
      score: t?.result?.score ?? 0,
      date: new Date(t.createdAt).toLocaleDateString("id-ID", { day: 'numeric', month: 'short' }),
    }));
  }, [tests]);

  // 2. Data Kurva Ebbinghaus
  const forgettingData = useMemo(() => {
    if (!note?.lastReviewedAt || !note?.intervalDays) return [];
    const interval = note.intervalDays;
    const points = [];
    for (let d = 0; d <= 7; d++) {
      const retention = Math.exp(-d / (interval * 1.4));
      points.push({
        day: `H+${d}`,
        retention: Math.round(retention * 100),
      });
    }
    return points;
  }, [note]);

  // 3. Info Review
  const nextReviewDate = note?.nextReviewAt ? new Date(note.nextReviewAt) : null;
  const isReviewOverdue = nextReviewDate && nextReviewDate < new Date();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      
      {/* === KARTU 1: FORGETTING CURVE & REVIEW === */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col h-full">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span className="w-2 h-6 bg-indigo-500 rounded-full"></span>
              Kekuatan Ingatan
            </h3>
            <p className="text-xs text-gray-500 mt-1 ml-4">Prediksi retensi memori (Ebbinghaus)</p>
          </div>
          {note?.nextReviewAt && (
            <div className={`px-3 py-1 rounded-full text-xs font-semibold ${isReviewOverdue ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
              {isReviewOverdue ? "Perlu Review!" : "Aman"}
            </div>
          )}
        </div>

        {/* Chart Area */}
        <div className="flex-1 min-h-[200px]">
          {forgettingData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forgettingData}>
                <defs>
                  <linearGradient id="colorRetention" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 10}} />
                <YAxis hide domain={[0, 100]} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#6366f1', strokeWidth: 1, strokeDasharray: '5 5' }} />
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
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 p-4 border-2 border-dashed border-gray-100 rounded-2xl">
              <BrainIcon className="w-8 h-8 mb-2 text-gray-300" />
              <p className="text-sm">Selesaikan satu tes untuk melihat kurva ingatanmu.</p>
            </div>
          )}
        </div>

        {/* Review Info Footer */}
        <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-4">
          <div>
            <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Review Berikutnya</div>
            <div className={`text-sm font-semibold mt-0.5 ${isReviewOverdue ? 'text-red-600' : 'text-gray-800'}`}>
              {nextReviewDate 
                ? nextReviewDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
                : "-"}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Interval</div>
            <div className="text-sm font-semibold text-gray-800 mt-0.5">
              {note?.intervalDays ? `${note.intervalDays} Hari` : "Baru"}
            </div>
          </div>
        </div>
      </div>

      {/* === KARTU 2: PROGRESS SKOR === */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col h-full">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
              Riwayat Skor
            </h3>
            <p className="text-xs text-gray-500 mt-1 ml-4">Perkembangan nilai tes pemahaman</p>
          </div>
          {performanceData.length > 0 && (
            <div className="text-right">
              <span className="block text-2xl font-bold text-emerald-600">
                {Math.round(performanceData.reduce((a, b) => a + b.score, 0) / performanceData.length)}%
              </span>
              <span className="text-[10px] text-gray-400 uppercase font-bold">Rata-rata</span>
            </div>
          )}
        </div>

        <div className="flex-1 min-h-[200px]">
          {performanceData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceData}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 10}} />
                <YAxis hide domain={[0, 100]} />
                <Tooltip content={<CustomTooltip score />} cursor={{ stroke: '#10b981', strokeWidth: 1, strokeDasharray: '5 5' }} />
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
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 p-4 border-2 border-dashed border-gray-100 rounded-2xl">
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
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3M3.343 15.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
);

const ChartBarIcon = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

/* ================= CUSTOM TOOLTIP ================= */
function CustomTooltip({ active, payload, label, score }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/90 backdrop-blur-sm p-3 border border-gray-100 rounded-xl shadow-lg text-sm">
        <p className="font-bold text-gray-800 mb-1">{label}</p>
        <p className={`${score ? 'text-emerald-600' : 'text-indigo-600'} font-semibold`}>
          {score ? `Skor: ${payload[0].value}%` : `Retensi: ${payload[0].value}%`}
        </p>
        {score && payload[0].payload.date && (
           <p className="text-[10px] text-gray-400 mt-1">{payload[0].payload.date}</p>
        )}
      </div>
    );
  }
  return null;
}