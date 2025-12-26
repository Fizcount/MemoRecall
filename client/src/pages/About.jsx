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
          {/* FONT SIZE DIKECILKAN (dari 4xl/5xl ke 3xl/4xl) */}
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

      {/* ================= 2. THE MISSION & CURVE ================= */}
      <section className="bg-white/70 backdrop-blur-2xl border border-white/60 rounded-[2rem] p-6 sm:p-8 shadow-xl overflow-hidden relative">
        <div className="grid lg:grid-cols-2 gap-8 items-center relative z-10">
          {/* Teks Misi */}
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <span className="w-8 h-1 bg-indigo-500 rounded-full"></span>
                Latar Belakang
              </h2>
            </div>
            {/* FONT SIZE DIKECILKAN (dari lg ke base) */}
            <p className="text-gray-600 leading-relaxed text-base">
              Otak manusia didesain untuk melupakan hal-hal yang dianggap tidak
              penting. Tanpa pengulangan, hampir <b>70% informasi baru</b> akan
              hilang dalam 24 jam pertama.
            </p>
            <p className="text-gray-600 leading-relaxed text-base">
              Saya membangun <b>MemoRecall</b> sebagai solusi personal untuk
              melawan lupa. Aplikasi ini bukan sekadar catatan digital,
              melainkan alat bantu belajar yang menggabungkan{" "}
              <b>AI (Artificial Intelligence)</b> dengan metode ilmiah{" "}
              <i>Spaced Repetition</i> untuk menjaga ingatan tetap tajam.
            </p>
          </div>

          {/* Ilustrasi Forgetting Curve (AKURAT & DIPERBAIKI) */}
          <div className="bg-white/50 rounded-2xl p-4 border border-indigo-50 shadow-inner">
            <div className="mb-3 text-center">
              <span className="text-[10px] font-bold tracking-widest text-indigo-400 uppercase">
                The Ebbinghaus Forgetting Curve (Spaced Repetition)
              </span>
            </div>

            <div className="relative w-full aspect-[16/9]">
              <svg
                viewBox="0 0 700 350"
                className="w-full h-full overflow-visible font-sans"
              >
                {/* Grid Lines & Y-Axis Labels */}
                <g stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4 4">
                  <line x1="50" y1="20" x2="680" y2="20" /> {/* 100% */}
                  <line x1="50" y1="90" x2="680" y2="90" /> {/* 90% */}
                  <line x1="50" y1="160" x2="680" y2="160" /> {/* 80% */}
                  <line x1="50" y1="230" x2="680" y2="230" /> {/* 70% */}
                  <line x1="50" y1="300" x2="680" y2="300" /> {/* 60% */}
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
                  <text x="45" y="95">
                    90%
                  </text>
                  <text x="45" y="165">
                    80%
                  </text>
                  <text x="45" y="235">
                    70%
                  </text>
                  <text x="45" y="305">
                    60%
                  </text>
                </g>

                {/* X-Axis Labels (Days) */}
                <g
                  fontSize="12"
                  fill="#6b7280"
                  textAnchor="middle"
                  fontWeight="500"
                >
                  <text x="50" y="325">
                    0
                  </text>
                  <text x="140" y="325">
                    1
                  </text>
                  <text x="320" y="325">
                    3
                  </text>
                  <text x="590" y="325">
                    6
                  </text>
                  <text x="680" y="325">
                    Days
                  </text>
                </g>
                <line
                  x1="50"
                  y1="300"
                  x2="50"
                  y2="310"
                  stroke="#6b7280"
                  strokeWidth="2"
                />
                <line
                  x1="140"
                  y1="300"
                  x2="140"
                  y2="310"
                  stroke="#6b7280"
                  strokeWidth="2"
                />
                <line
                  x1="320"
                  y1="300"
                  x2="320"
                  y2="310"
                  stroke="#6b7280"
                  strokeWidth="2"
                />
                <line
                  x1="590"
                  y1="300"
                  x2="590"
                  y2="310"
                  stroke="#6b7280"
                  strokeWidth="2"
                />

                {/* --- CURVES --- */}

                {/* Curve 1: First Learned (Curam) */}
                <path
                  d="M 50,20 Q 95,140 140,160"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="3"
                />

                {/* Review 1 Jump & Curve (Lebih Landai) */}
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
                <path
                  d="M 140,20 Q 230,120 320,160"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3"
                />

                {/* Review 2 Jump & Curve (Sangat Landai) */}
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
                <path
                  d="M 320,20 Q 455,80 590,160"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3"
                />

                {/* Review 3 Jump & Curve (Hampir Datar) */}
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
                <path
                  d="M 590,20 Q 635,40 680,60"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3"
                />

                {/* Points & Labels */}
                <circle cx="50" cy="20" r="4" fill="#ef4444" />
                <text
                  x="50"
                  y="10"
                  fontSize="10"
                  fill="#ef4444"
                  textAnchor="middle"
                  fontWeight="bold"
                >
                  FIRST LEARNED
                </text>

                <g fill="#10b981">
                  <circle cx="140" cy="20" r="4" />
                  <circle cx="320" cy="20" r="4" />
                  <circle cx="590" cy="20" r="4" />
                  <text
                    x="140"
                    y="10"
                    fontSize="10"
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    REVIEWED
                  </text>
                  <text
                    x="320"
                    y="10"
                    fontSize="10"
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    REVIEWED
                  </text>
                  <text
                    x="590"
                    y="10"
                    fontSize="10"
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    REVIEWED
                  </text>
                </g>

                {/* Arrow Marker Definition */}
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
            <p className="text-center text-[10px] text-gray-500 mt-3 italic">
              Ilustrasi: Pengulangan berkala (Review) mengembalikan ingatan ke
              100% dan memperlambat proses lupa.
            </p>
          </div>
        </div>
      </section>

      {/* ================= 3. DESIGN PHILOSOPHY ================= */}
      <section>
        {/* FONT SIZE DIKECILKAN */}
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

      {/* ================= 4. TECH STACK (UPDATED) ================= */}
      <section className="bg-gradient-to-r from-slate-900 to-indigo-900 rounded-[2rem] p-8 text-white shadow-2xl relative overflow-hidden">
        {/* Background Decor */}
        <div className="absolute top-0 left-0 w-full h-full opacity-20">
          <svg
            className="w-full h-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <path d="M0 100 C 20 0 50 0 100 100 Z" fill="url(#grad-bg)" />
          </svg>
        </div>

        <div className="relative z-10 text-center">
          {/* FONT SIZE DIKECILKAN */}
          <h2 className="text-lg font-semibold mb-6 uppercase tracking-widest text-indigo-200">
            Teknologi di Balik Layar
          </h2>

          <div className="flex flex-wrap justify-center gap-3 mb-10 max-w-2xl mx-auto">
            <TechBadge label="React.js" icon="⚛️" />
            <TechBadge label="Vite" icon="⚡" />
            <TechBadge label="Tailwind CSS" icon="🎨" />
            <TechBadge label="Firebase Auth & DB" icon="🔥" />
            <TechBadge label="OpenRouter API" icon="🔌" />
            <TechBadge label="Xiaomi Mimo AI" icon="🤖" />
            <TechBadge label="Recharts" icon="📊" />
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
      {/* FONT SIZE DIKECILKAN */}
      <h3 className="text-lg font-bold text-gray-800 mb-2">{title}</h3>
      <p className="text-sm text-gray-600 leading-relaxed">{desc}</p>
    </div>
  );
}

function TechBadge({ label, icon }) {
  return (
    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm text-xs font-medium text-gray-200 hover:bg-white/10 hover:border-white/30 transition cursor-default select-none">
      <span>{icon}</span> {label}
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
const SparkleIcon = () => (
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
      d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
    />
  </svg>
);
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
