// src/services/reflectionService.js
import { db } from "./firebaseConfig";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { generateAI } from "./aiService";

/* ================= 1. ANALISIS METAKOGNISI (AI) ================= */
export const analyzeMetacognition = async (reflection, activityData) => {
  // 1. DETEKSI TIPE AKTIVITAS
  const type = activityData?.type || "General";
  const isQuiz = type.includes("Rapid") || type.includes("Drill");
  const isTeach = type.includes("Feynman") || type.includes("Teach");
  const isEssay = type.includes("Understanding") || type.includes("Tes");

  // 2. SIAPKAN RINGKASAN KINERJA (Context untuk AI)
  let performanceContext = "";

  if (isQuiz) {
    performanceContext = `
      - Tipe: Kuis Cepat (Rapid Fire)
      - Jumlah Salah: ${activityData?.mistakes?.length || 0} soal.
      - Akurasi: ${activityData?.score || 0}%
    `;
  } else if (isTeach) {
    performanceContext = `
      - Tipe: Teknik Feynman (User Mengajar AI)
      - Skor Pengajaran: ${activityData?.score || 0}/100
      - Feedback AI Sebelumnya: "${activityData?.weaknesses || "-"}"
    `;
  } else if (isEssay) {
    performanceContext = `
      - Tipe: Tes Pemahaman Mandiri (Essay)
      - Kekuatan User: "${activityData?.strengths || "-"}"
      - Kelemahan User: "${activityData?.weaknesses || "-"}"
    `;
  } else {
    performanceContext = `- Tipe: Review Manual / Umum`;
  }

  // 3. PROMPT AI YANG LEBIH PINTAR
  const prompt = `
    BERTINDAK SEBAGAI: Psikolog Pendidikan & Coach Metakognisi.
    
    KONTEKS AKTIVITAS USER:
    ${performanceContext}
    
    REFLEKSI DIRI USER (Curhatan setelah aktivitas):
    - User Merasa Paham: "${reflection.understood}"
    - User Masih Bingung: "${reflection.confused}"
    - Alasan Kesalahan/Kendala: "${reflection.whyMistake}"
    - Rencana Selanjutnya: "${reflection.action}"

    TUGAS:
    Analisis kesenjangan antara "Kinerja Aktual" (Skor/Feedback) dengan "Perasaan User" (Refleksi).
    Berikan saran singkat yang hangat untuk meningkatkan cara belajar user.

    OUTPUT JSON MURNI:
    {
      "confidence_score": number (0-100), 
      "risk_areas": ["Area A", "Area B"], 
      "advice": "Satu kalimat saran taktis & memotivasi (max 25 kata)."
    }
  `;

  try {
    // Panggil AI
    const raw = await generateAI({ type: "quiz", prompt });
    const cleanRaw = raw.replace(/```json|```/g, "").trim();
    return JSON.parse(cleanRaw);
  } catch (error) {
    console.warn("AI Analysis Failed", error);
    // Fallback response jika AI gagal/offline
    return {
      confidence_score: 50,
      risk_areas: ["Koneksi AI"],
      advice:
        "Refleksi yang bagus! Tetap konsisten dan perbaiki bagian yang masih kurang.",
    };
  }
};

/* ================= 2. SIMPAN KE FIREBASE ================= */
export const saveReflectionEntry = async (
  userId,
  noteId,
  activityData,
  reflectionData,
  aiAnalysis
) => {
  if (!db) throw new Error("Koneksi Database bermasalah.");
  if (!userId) throw new Error("User ID tidak ditemukan.");

  try {
    // Siapkan data detail yang spesifik per tipe
    let activityDetails = {};

    if (activityData?.type?.includes("Rapid")) {
      activityDetails = {
        mistakesCount: activityData?.mistakes?.length || 0,
        totalQuestions: activityData?.totalQuestions || 0,
      };
    } else if (
      activityData?.type?.includes("Teach") ||
      activityData?.type?.includes("Feynman")
    ) {
      activityDetails = {
        aiFeedback: activityData?.weaknesses || "-", // Di TeachAI, advice disimpan di 'weaknesses'
      };
    } else if (activityData?.type?.includes("Understanding")) {
      activityDetails = {
        strengths: activityData?.strengths || "-",
        weaknesses: activityData?.weaknesses || "-",
      };
    }

    // Simpan Dokumen
    await addDoc(collection(db, "reflections"), {
      userId: userId,
      noteId: noteId || "general",
      timestamp: serverTimestamp(),

      // Data Aktivitas (Skor, Tipe)
      activityContext: {
        type: activityData?.type || "General Review",
        score: activityData?.score || 0,
        ...activityDetails, // Spread detail spesifik di sini
      },

      // Input User
      userReflection: {
        understood: reflectionData.understood,
        confused: reflectionData.confused,
        whyMistake: reflectionData.whyMistake,
        action: reflectionData.action,
      },

      // Hasil Analisis AI Refleksi
      aiAnalysis: aiAnalysis,
    });

    console.log("✅ Refleksi Berhasil Disimpan ke Firebase!");
    return true;
  } catch (error) {
    console.error("🔥 Gagal simpan refleksi:", error);
    if (error.code === "permission-denied") {
      throw new Error("Izin Database Ditolak. Cek Rules Firebase.");
    }
    throw error;
  }
};
