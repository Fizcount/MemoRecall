// src/data/onboardingSlides.jsx
import React from "react";

// Kita pakai Icon SVG yang sudah ada biar hemat size
// Nanti bisa kamu ganti dengan <img src="..." /> kalau punya gambar PNG/JPG
export const onboardingSlides = [
  {
    id: 1,
    title: "Catat Cepat, Paham Kilat",
    desc: "Tulis catatanmu atau upload PDF materi kuliah. Biarkan AI merapikan dan membuatkan ringkasannya untukmu.",
    icon: (
      <svg
        className="w-40 h-40 text-indigo-500 drop-shadow-2xl"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1}
          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
        />
      </svg>
    ),
  },
  {
    id: 2,
    title: "Anti Lupa dengan AI",
    desc: "Algoritma Spaced Repetition akan mengatur jadwal review kamu. Tidak ada lagi sistem kebut semalam.",
    icon: (
      <svg
        className="w-40 h-40 text-purple-500 drop-shadow-2xl"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
  {
    id: 3,
    title: "Uji Diri Sendiri",
    desc: "Fitur Flashcard & AI Quiz siap menguji pemahamanmu. Ajarkan AI (Feynman Technique) untuk menguasai materi.",
    icon: (
      <svg
        className="w-40 h-40 text-green-500 drop-shadow-2xl"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1}
          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
];
