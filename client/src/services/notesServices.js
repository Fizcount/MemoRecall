// src/services/notesService.js
import { db } from "./firebaseConfig";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";
import { computeNextReview } from "./forgettingService";

/**
 * recordReview:
 * - noteDoc: existing note object from Firestore (must contain id)
 * - scorePct: 0-100
 * - metadata: optional { type: 'understanding'|'quiz', details: {...} }
 */
export async function recordReview(noteDoc, scorePct, metadata = {}) {
  if (!noteDoc || !noteDoc.id) throw new Error("noteDoc must include id");
  const noteRef = doc(db, "notes", noteDoc.id);

  // compute next review
  const { nextReviewAt, ef, intervalDays, lastReviewAt, reason } =
    computeNextReview(noteDoc, scorePct);

  // review item to append
  const reviewItem = {
    createdAt: lastReviewAt,
    score: scorePct,
    ef,
    intervalDays,
    nextReviewAt,
    reason,
    metadata,
  };

  // update firestore: append history, and set ef/interval/next/last
  await updateDoc(noteRef, {
    reviewHistory: arrayUnion(reviewItem),
    ef,
    intervalDays,
    nextReviewAt,
    lastReviewedAt: lastReviewAt,
  });

  return { reviewItem, nextReviewAt };
}
