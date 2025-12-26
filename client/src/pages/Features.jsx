// src/pages/Features.jsx
import React from "react";

export default function Features() {
  const features = [
    {
      title: "AI Summary",
      desc: "Ubah catatan panjang jadi ringkasan padat dalam hitungan detik. Hemat waktu bacamu hingga 80%.",
      icon: <SparklesIcon />,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Tes Pemahaman",
      desc: "Uji seberapa dalam kamu mengerti materi. AI akan membuat soal otomatis dari catatanmu.",
      icon: <CheckListIcon />,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Flashcard",
      desc: "Hafalkan poin penting dengan metode kartu bolak-balik. Cepat, praktis, dan efektif.",
      icon: <CardsIcon />,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Teach AI",
      desc: "Teknik Feynman: Ajarkan materi ke AI. Jika kamu bisa menjelaskannya, berarti kamu paham.",
      icon: <ChatIcon />,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Forgetting Curve",
      desc: "Algoritma pintar yang memberitahu KAPAN harus review materi sebelum ingatanmu pudar.",
      icon: <CurveIcon />,
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Progress Analytics",
      desc: "Pantau grafik belajarmu. Lihat datanya, rasakan peningkatannya setiap hari.",
      icon: <ChartIcon />,
      color: "bg-indigo-100 text-indigo-600",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 sm:px-6">
      {/* HEADER SECTION */}
      <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
          Belajar Lebih Cerdas, <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
            Bukan Lebih Keras.
          </span>
        </h1>
        <p className="text-lg text-gray-600 leading-relaxed">
          MemoRecall dilengkapi fitur berbasis AI dan sains pembelajaran untuk
          memaksimalkan daya ingatmu.
        </p>
      </div>

      {/* BENTO GRID LAYOUT */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {features.map((f, i) => (
          <div
            key={i}
            className="
              group relative p-8 rounded-[2rem]
              bg-white/40 backdrop-blur-xl
              border border-white/60 shadow-lg
              hover:bg-white/60 hover:shadow-2xl hover:-translate-y-1
              transition-all duration-300 ease-out
              flex flex-col h-full
            "
          >
            {/* ICON BADGE */}
            <div
              className={`w-14 h-14 rounded-2xl ${f.color} flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300`}
            >
              {f.icon}
            </div>

            {/* CONTENT */}
            <h3 className="text-xl font-bold text-gray-900 mb-3">{f.title}</h3>
            <p className="text-gray-600 text-sm leading-relaxed flex-1">
              {f.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================= ICONS (SVG) ================= */

const SparklesIcon = () => (
  <svg
    className="w-7 h-7"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
    />
  </svg>
);

const CheckListIcon = () => (
  <svg
    className="w-7 h-7"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
    />
  </svg>
);

const CardsIcon = () => (
  <svg
    className="w-7 h-7"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
    />
  </svg>
);

const ChatIcon = () => (
  <svg
    className="w-7 h-7"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
    />
  </svg>
);

const CurveIcon = () => (
  <svg
    className="w-7 h-7"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
    />
  </svg>
);

const ChartIcon = () => (
  <svg
    className="w-7 h-7"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
    />
  </svg>
);
