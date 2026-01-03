// src/pages/About.jsx
import React from "react";
import logoSVG from "../assets/logo.svg";

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 space-y-12">
      {/* ================= 1. HERO SECTION ================= */}
      <section className="text-center space-y-4">
        <div className="inline-flex items-center justify-center p-4 bg-white/40 backdrop-blur-xl rounded-2xl shadow-lg border border-white/50 relative group hover:scale-105 transition-transform duration-500">
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 rounded-2xl blur-xl opacity-50 group-hover:opacity-100 transition duration-500"></div>
          <img
            src={logoSVG}
            alt="MemoRecall Logo"
            className="w-16 h-16 object-contain relative z-10"
          />
        </div>

        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-2">
            Tentang{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
              MemoRecall
            </span>
          </h1>
          <p className="text-lg text-gray-500 font-medium">
            "Connecting thoughts, flowing memory."
          </p>
        </div>
      </section>

      {/* ================= 2. THE PROBLEM (FORGETTING CURVE) ================= */}
      <section className="bg-white/70 backdrop-blur-2xl border border-white/60 rounded-[2rem] p-6 sm:p-8 shadow-xl overflow-hidden relative">
        <div className="grid lg:grid-cols-2 gap-8 items-center relative z-10">
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <span className="w-8 h-1 bg-indigo-500 rounded-full"></span>
                Masalah: Kita Mudah Lupa
              </h2>
            </div>
            <p className="text-gray-600 leading-relaxed text-base">
              Otak manusia didesain untuk melupakan hal-hal yang dianggap tidak
              penting. Tanpa pengulangan, hampir <b>70% informasi baru</b> akan
              hilang dalam 24 jam pertama.
            </p>
            <p className="text-gray-600 leading-relaxed text-base">
              Saya membangun <b>MemoRecall</b> dengan pondasi ilmiah{" "}
              <i>Spaced Repetition</i> untuk melawan kurva lupa ini secara
              otomatis.
            </p>
          </div>

          <div className="bg-white/50 rounded-2xl p-4 border border-indigo-50 shadow-inner">
            <div className="mb-3 text-center">
              <span className="text-[10px] font-bold tracking-widest text-indigo-400 uppercase">
                The Ebbinghaus Forgetting Curve
              </span>
            </div>
            <div className="relative w-full aspect-[16/9]">
              <svg
                viewBox="0 0 700 350"
                className="w-full h-full overflow-visible font-sans"
              >
                {/* Grid & Curves */}
                <g stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4 4">
                  <line x1="50" y1="20" x2="680" y2="20" />
                  <line x1="50" y1="90" x2="680" y2="90" />
                  <line x1="50" y1="160" x2="680" y2="160" />
                  <line x1="50" y1="230" x2="680" y2="230" />
                  <line x1="50" y1="300" x2="680" y2="300" />
                </g>
                <g
                  fontSize="12"
                  fill="#6b7280"
                  textAnchor="end"
                  fontWeight="500"
                >
                  <text x="45" y="25">
                    100%
                  </text>
                  <text x="45" y="165">
                    50%
                  </text>
                  <text x="45" y="305">
                    0%
                  </text>
                </g>
                {/* Curve Merah (Lupa Cepat) */}
                <path
                  d="M 50,20 Q 95,140 140,160"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="3"
                />
                <line
                  x1="140"
                  y1="160"
                  x2="140"
                  y2="20"
                  stroke="#10b981"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  markerEnd="url(#arrow)"
                />
                {/* Curve Hijau 1 */}
                <path
                  d="M 140,20 Q 230,120 320,160"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3"
                />
                <line
                  x1="320"
                  y1="160"
                  x2="320"
                  y2="20"
                  stroke="#10b981"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  markerEnd="url(#arrow)"
                />
                {/* Curve Hijau 2 */}
                <path
                  d="M 320,20 Q 455,80 590,160"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3"
                />
                <line
                  x1="590"
                  y1="160"
                  x2="590"
                  y2="20"
                  stroke="#10b981"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  markerEnd="url(#arrow)"
                />
                {/* Curve Hijau 3 (Landai) */}
                <path
                  d="M 590,20 Q 635,40 680,60"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3"
                />
                <circle cx="50" cy="20" r="4" fill="#ef4444" />
                <defs>
                  <marker
                    id="arrow"
                    markerWidth="10"
                    markerHeight="10"
                    refX="9"
                    refY="3"
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <path d="M0,0 L0,6 L9,3 z" fill="#10b981" />
                  </marker>
                </defs>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 3. THE SOLUTION (MULTIMODAL LEARNING) ================= */}
      <section className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-[2rem] p-8 border border-white/50 shadow-lg relative overflow-hidden">
        {/* Decor */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/40 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

        <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
          <div className="order-2 md:order-1 flex justify-center">
            <div className="w-40 h-40 bg-white rounded-full flex items-center justify-center shadow-md relative">
              <div className="absolute inset-0 bg-indigo-100 rounded-full animate-ping opacity-20"></div>
              <BrainCircuitIcon />
            </div>
          </div>

          <div className="order-1 md:order-2 space-y-4">
            <div>
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <span className="w-8 h-1 bg-purple-500 rounded-full"></span>
                Solusi: Multimodal Learning
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed font-medium">
              "Satu metode tidak cocok untuk semua situasi. Kami menggabungkan
              kecepatan, pemahaman, dan refleksi."
            </p>
            <p className="text-gray-600 leading-relaxed text-sm">
              MemoRecall menggunakan 3 pilar utama dalam proses belajar:
            </p>

            <ul className="space-y-4 mt-3">
              {/* 1. Kecepatan (Flashcard & Rapid Fire) */}
              <li className="flex items-start gap-3">
                <span className="mt-1 p-1.5 bg-orange-100 text-orange-600 rounded-full">
                  <LightningIcon className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-sm font-bold text-gray-800 block">
                    Speed & Recall (Flashcard + Rapid Fire)
                  </span>
                  <span className="text-xs text-gray-600 leading-snug">
                    Melatih kecepatan otak memanggil memori. Cocok untuk
                    menghafal istilah, vocab, atau fakta singkat di bawah
                    tekanan waktu.
                  </span>
                </div>
              </li>

              {/* 2. Pemahaman (Teach AI & Tes) */}
              <li className="flex items-start gap-3">
                <span className="mt-1 p-1.5 bg-purple-100 text-purple-600 rounded-full">
                  <ChatBubbleIcon className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-sm font-bold text-gray-800 block">
                    Deep Comprehension (Teach AI + Tes Pemahaman)
                  </span>
                  <span className="text-xs text-gray-600 leading-snug">
                    Menggunakan <b>Teknik Feynman</b>. Kamu diajak menjelaskan
                    materi ke AI untuk memastikan kamu benar-benar paham
                    konsepnya, bukan cuma hafal.
                  </span>
                </div>
              </li>

              {/* 3. Refleksi (Metakognisi) */}
              <li className="flex items-start gap-3">
                <span className="mt-1 p-1.5 bg-teal-100 text-teal-600 rounded-full">
                  <SparkleIcon className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-sm font-bold text-gray-800 block">
                    Metacognition (Jeda Refleksi)
                  </span>
                  <span className="text-xs text-gray-600 leading-snug">
                    Analisis diri setelah belajar. AI membantu mengidentifikasi
                    celah pengetahuan (Knowledge Gaps) dan memberikan saran
                    perbaikan.
                  </span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ================= 4. PHILOSOPHY ================= */}
      <section>
        <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">
          Filosofi di Balik Logo
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          <PhilosophyCard
            icon={<CubeIcon />}
            title="Struktur Memori"
            desc="Huruf 'M' yang kokoh melambangkan tempat penyimpanan ingatan yang terstruktur rapi, bukan sekadar tumpukan catatan acak."
          />
          <PhilosophyCard
            icon={<WaveIcon />}
            title="Siklus Recall"
            desc="Garis lengkung yang saling terhubung merepresentasikan proses pemanggilan kembali (Active Recall) yang terus mengalir."
          />
          <PhilosophyCard
            icon={<SparkleIcon />}
            title="Transformasi Ilmu"
            desc="Gradasi warna Indigo ke Pink melambangkan perubahan dari data mentah menjadi pemahaman mendalam yang menyenangkan."
          />
        </div>
      </section>

      {/* ================= 5. TECH STACK (SVG ICONS) ================= */}
      <section className="bg-gradient-to-r from-slate-900 to-indigo-900 rounded-[2rem] p-8 text-white shadow-2xl relative overflow-hidden">
        <div className="relative z-10 text-center">
          <h2 className="text-lg font-semibold mb-6 uppercase tracking-widest text-indigo-200">
            Teknologi di Balik Layar
          </h2>
          <div className="flex flex-wrap justify-center gap-3 mb-10 max-w-2xl mx-auto">
            <TechBadge label="React.js" icon={<ReactIcon />} />
            <TechBadge label="Vite" icon={<ViteIcon />} />
            <TechBadge label="Tailwind CSS" icon={<TailwindIcon />} />
            <TechBadge label="Firebase" icon={<FirebaseIcon />} />
            <TechBadge label="OpenRouter API" icon={<ApiIcon />} />
            <TechBadge label="Recharts" icon={<ChartIcon />} />
          </div>

          <div className="border-t border-white/10 pt-6 max-w-lg mx-auto">
            <p className="text-gray-400 mb-2 text-xs uppercase tracking-wide">
              Developed & Designed by
            </p>
            <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              Faiz Ramadhan Aji
            </h3>

            <div className="flex justify-center gap-6 mt-6">
              <SocialLink
                href="https://github.com/fizcount"
                icon={<GithubIcon />}
                label="GitHub"
              />
              <SocialLink
                href="https://instagram.com/fizcount"
                icon={<InstagramIcon />}
                label="Instagram"
              />
              <SocialLink
                href="mailto:faizramadhan4444@gmail.com"
                icon={<MailIcon />}
                label="Email"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ================= COMPONENTS ================= */

function PhilosophyCard({ icon, title, desc }) {
  return (
    <div className="group bg-white/50 backdrop-blur-sm border border-white/60 p-6 rounded-2xl hover:bg-white hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-gray-800 mb-2">{title}</h3>
      <p className="text-sm text-gray-600 leading-relaxed">{desc}</p>
    </div>
  );
}

function TechBadge({ label, icon }) {
  return (
    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm text-xs font-medium text-gray-200 hover:bg-white/10 hover:border-white/30 transition cursor-default select-none">
      <span className="w-4 h-4 flex items-center justify-center">{icon}</span>{" "}
      {label}
    </span>
  );
}

function SocialLink({ href, icon, label }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="p-3 bg-white/5 rounded-full hover:bg-white/20 transition text-gray-300 hover:text-white hover:scale-110"
      title={label}
    >
      {icon}
    </a>
  );
}

/* ================= ICONS (SVG) ================= */

// --- General Icons ---
const BrainCircuitIcon = () => (
  <svg
    className="w-20 h-20 text-indigo-500"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
    />
  </svg>
);
const LightningIcon = ({ className = "w-6 h-6" }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M13 10V3L4 14h7v7l9-11h-7z"
    />
  </svg>
);
const ChatBubbleIcon = ({ className = "w-6 h-6" }) => (
  <svg
    className={className}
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
const CubeIcon = () => (
  <svg
    className="w-6 h-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
    />
  </svg>
);
const WaveIcon = () => (
  <svg
    className="w-6 h-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
    />
  </svg>
);
const SparkleIcon = ({ className = "w-6 h-6" }) => (
  <svg
    className={className}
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

// --- Tech Stack Icons (Simplified SVGs) ---
const ReactIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    className="w-full h-full"
  >
    <circle cx="12" cy="12" r="2" />
    <path
      d="M12 2.5c4 0 9 2 9 9.5s-5 9.5-9 9.5-9-2-9-9.5 5-9.5 9-9.5z"
      transform="rotate(45 12 12)"
      opacity="0.7"
    />
    <path
      d="M12 2.5c4 0 9 2 9 9.5s-5 9.5-9 9.5-9-2-9-9.5 5-9.5 9-9.5z"
      transform="rotate(-45 12 12)"
      opacity="0.7"
    />
    <path
      d="M12 2.5c4 0 9 2 9 9.5s-5 9.5-9 9.5-9-2-9-9.5 5-9.5 9-9.5z"
      opacity="0.7"
    />
  </svg>
);
const ViteIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    className="w-full h-full"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M13 10V3L4 14h7v7l9-11h-7z"
    />
  </svg>
);
const TailwindIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    className="w-full h-full"
  >
    <path d="M3.5 12.5c2-4 6-3 7 0 2 4 7 2 8-2" />
    <path d="M3.5 16.5c2-4 6-3 7 0 2 4 7 2 8-2" />
  </svg>
);
const FirebaseIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    className="w-full h-full"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z"
    />
  </svg>
);
const ApiIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    className="w-full h-full"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
    />
  </svg>
);
const ChartIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    className="w-full h-full"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
    />
  </svg>
);

// --- Social Icons ---
const GithubIcon = () => (
  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);
const InstagramIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);
const MailIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);
