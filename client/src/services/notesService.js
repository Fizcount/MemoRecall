// src/services/notesService.js
import { db } from "../services/firebaseConfig";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";
import { computeNextReview } from "./forgettingService";

/**
 * recordReview:
 * - Menghitung adaptive forgetting curve
 * - Menambahkan item review ke reviewHistory
 * - Mengembalikan seluruh nilai yang diperlukan
 *
 * NOTE:
 * - Fungsi ini dibuat defensif supaya tidak pernah mengirim `undefined` ke Firestore.
 */
export async function recordReview(noteDoc, scorePct, metadata = {}) {
  if (!noteDoc || !noteDoc.id) {
    throw new Error("recordReview membutuhkan noteDoc dengan field .id");
  }

  const noteRef = doc(db, "notes", noteDoc.id);

  // Hitung forgetting curve (SELALU return nilai aman)
  let computed;
  try {
    computed = computeNextReview(noteDoc, scorePct);
  } catch (err) {
    // Jika computeNextReview error, jangan biarkan app crash tanpa info
    console.error("computeNextReview error:", err);
    // fallback aman
    computed = {
      nextReviewAt: null,
      ef: typeof noteDoc.ef === "number" ? noteDoc.ef : 2.5,
      intervalDays:
        typeof noteDoc.intervalDays === "number" ? noteDoc.intervalDays : 1,
      lastReviewedAt: Date.now(),
      reason: "computeNextReview failed; fallback defaults used.",
    };
  }

  // Normalisasi / fallback nilai agar tidak ada undefined
  const safeNextReviewAt =
    typeof computed.nextReviewAt === "number" ? computed.nextReviewAt : null;

  const safeEf =
    typeof computed.ef === "number"
      ? computed.ef
      : typeof noteDoc.ef === "number"
      ? noteDoc.ef
      : 2.5;

  const safeIntervalDays =
    typeof computed.intervalDays === "number"
      ? computed.intervalDays
      : typeof noteDoc.intervalDays === "number"
      ? noteDoc.intervalDays
      : 1;

  const safeLastReviewedAt =
    typeof computed.lastReviewedAt === "number"
      ? computed.lastReviewedAt
      : Date.now();

  const safeReason =
    typeof computed.reason === "string"
      ? computed.reason
      : computed.reason?.toString() ?? "Adaptive model applied.";

  // Item yang masuk riwayat (pastikan tidak ada undefined di dalamnya)
  const reviewItem = {
    createdAt: safeLastReviewedAt,
    score: typeof scorePct === "number" && !isNaN(scorePct) ? scorePct : 0,
    ef: safeEf,
    intervalDays: safeIntervalDays,
    nextReviewAt: safeNextReviewAt,
    reason: safeReason,
    metadata: metadata ?? {},
  };

  // Build update payload dan pastikan tidak ada nilai undefined
  const updatePayload = {
    reviewHistory: arrayUnion(reviewItem),
    nextReviewAt: safeNextReviewAt,
    ef: safeEf,
    intervalDays: safeIntervalDays,
    lastReviewedAt: safeLastReviewedAt,
  };

  // Firestore update (try/catch untuk debugging lebih baik)
  try {
    await updateDoc(noteRef, updatePayload);
  } catch (err) {
    console.error("Failed to update note review fields:", err, {
      noteId: noteDoc.id,
      updatePayload,
    });
    throw err; // biarkan caller tahu kalau gagal
  }

  // Selalu return nilai lengkap (tidak ada undefined)
  return {
    reviewItem,
    nextReviewAt: safeNextReviewAt,
    ef: safeEf,
    intervalDays: safeIntervalDays,
    lastReviewedAt: safeLastReviewedAt,
  };
}
