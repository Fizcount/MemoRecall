// src/services/notesService.js
import { db } from "../services/firebaseConfig";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";
// ✅ Pastikan import ini benar (sesuaikan path folder jika perlu)
import { computeNextReview } from "./forgettingService";

export async function recordReview(noteDoc, scorePct, metadata = {}) {
  if (!noteDoc || !noteDoc.id) {
    throw new Error("recordReview membutuhkan noteDoc dengan field .id");
  }

  const noteRef = doc(db, "notes", noteDoc.id);

  // 1. Hitung Jadwal Baru (Pakai forgettingService)
  let computed;
  try {
    computed = computeNextReview(noteDoc, scorePct);
  } catch (err) {
    console.error("computeNextReview error:", err);
    // Fallback jika error
    computed = {
      nextReviewAt: null,
      ef: 2.5,
      intervalDays: 1,
      repetitions: 0, // Default ulang
      lastReviewedAt: Date.now(),
      reason: "Error fallback",
    };
  }

  // 2. Siapkan Data Aman (Anti-Undefined)
  const safeNextReviewAt = computed.nextReviewAt || null;
  const safeEf = computed.ef || 2.5;
  const safeIntervalDays = computed.intervalDays || 1;
  const safeRepetitions = computed.repetitions || 0; // ✅ INI YANG DITAMBAHKAN
  const safeLastReviewedAt = computed.lastReviewedAt || Date.now();
  const safeReason = computed.reason || "Review recorded.";

  // 3. Item Riwayat (History)
  const reviewItem = {
    createdAt: safeLastReviewedAt,
    score: scorePct,
    ef: safeEf,
    intervalDays: safeIntervalDays,
    nextReviewAt: safeNextReviewAt,
    reason: safeReason,
    metadata: metadata || {},
  };

  // 4. Update Database (Payload)
  const updatePayload = {
    reviewHistory: arrayUnion(reviewItem),
    nextReviewAt: safeNextReviewAt,
    ef: safeEf,
    intervalDays: safeIntervalDays,
    lastReviewedAt: safeLastReviewedAt,

    // ✅ PENTING: Kita harus simpan ini agar algoritma tau ini review ke-berapa
    repetitions: safeRepetitions,
  };

  try {
    await updateDoc(noteRef, updatePayload);
  } catch (err) {
    console.error("Gagal update Firestore:", err);
    throw err;
  }

  // 5. Kembalikan data lengkap ke UI
  return {
    reviewItem,
    nextReviewAt: safeNextReviewAt,
    ef: safeEf,
    intervalDays: safeIntervalDays,
    lastReviewedAt: safeLastReviewedAt,
    repetitions: safeRepetitions, // ✅ Return juga ke UI
  };
}
