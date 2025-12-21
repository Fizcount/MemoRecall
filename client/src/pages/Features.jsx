// src/pages/Features.jsx
import { useState } from "react";

export default function Features() {
  const [openIndex, setOpenIndex] = useState(null);

  const features = [
    {
      title: "AI Summary",
      desc: "Merangkum catatan panjang menjadi ringkas dan mudah dipahami. Sangat berguna untuk membaca ulang materi secara cepat.",
    },
    {
      title: "Tes Pemahaman",
      desc: "Menguji dan menilai pemahamanmu terhadap materi secara objektif.",
    },
    {
      title: "Flashcard",
      desc: "Latihan cepat berbasis kartu hafalan. Efektif untuk menguasai poin penting dengan cepat.",
    },
    {
      title: "Teach AI",
      desc: "Kamu berperan sebagai guru dan AI sebagai murid. Mengajar adalah teknik pembelajaran paling kuat.",
    },
    {
      title: "Forgetting Curve",
      desc: "Menganalisis penurunan ingatan seiring waktu berdasarkan aktivitas belajarmu. Sistem akan membantu menentukan kapan waktu terbaik untuk mengulang materi agar tidak lupa.",
    },
    {
      title: "Progress Analytics",
      desc: "Visualisasi grafik perkembangan belajarmu dari waktu ke waktu. Pantau peningkatan pemahamanmu.",
    },
  ];


  const toggle = (i) => setOpenIndex(openIndex === i ? null : i);

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      {/* TITLE */}
      <h1 className="text-4xl font-semibold text-gray-900 tracking-tight mb-3">
        Features
      </h1>
      <p className="text-gray-600 mb-10 text-sm">
        Semua fitur smart yang ada di MemoRecall — dibuat untuk menemanimu
        belajar lebih efektif.
      </p>

      {/* LIST */}
      <div className="flex flex-col gap-6">
        {features.map((f, i) => (
          <div
            key={i}
            onClick={() => toggle(i)}
            className="
              relative p-6 rounded-3xl cursor-pointer
              bg-white/30 backdrop-blur-2xl
              border border-white/40 shadow-[0_8px_30px_rgba(0,0,0,0.06)]
              hover:shadow-[0_12px_40px_rgba(0,0,0,0.12)]
              hover:bg-white/40
              transition-all duration-300
            "
            style={{
              animation: `fadeSlideUp 0.6s ease ${(i * 0.08).toFixed(2)}s both`,
            }}
          >
            {/* Card Header */}
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900 tracking-wide">
                {f.title}
              </h2>

              {/* Plus/Minus Icon */}
              <div
                className={`
                  w-9 h-9 flex items-center justify-center rounded-xl 
                  transition-all duration-300
                  ${openIndex === i ? "bg-indigo-200/50" : "bg-white/40"}
                `}
              >
                <span className="text-xl text-gray-700 font-bold">
                  {openIndex === i ? "-" : "?"}
                </span>
              </div>
            </div>

            {/* EXPANDED TEXT */}
            {openIndex === i && (
              <div
                className="
                  mt-5 p-5 rounded-2xl bg-white/50 backdrop-blur-xl
                  border border-white/40 shadow-inner text-gray-700 text-sm
                  animate-fadeIn leading-relaxed
                "
              >
                {f.desc}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* STYLES */}
      <style>{`
        @keyframes fadeSlideUp {
          0% { opacity: 0; transform: translateY(14px); }
          100% { opacity: 1; transform: translateY(0); }
        }

        @keyframes fadeIn {
          0% { opacity: 0; transform: translateY(6px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.25s ease both;
        }
      `}</style>
    </div>
  );
}
