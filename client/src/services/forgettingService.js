// src/services/forgettingService.js
// Adaptive forgetting model (SM-2 baseline + adaptive adjustments)
// + simulation helper to compute schedule from a series of scores.
//
// Exports:
// - computeNextReview(note, scorePct) -> { nextReviewAt, ef, intervalDays, lastReviewedAt, reason }
// - simulateSchedule(scoresArray, opts) -> { steps: [...], finalState: {...} }
//

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

/**
 * Convert raw percent score (0-100) into quality 0-5 (Anki style)
 */
function scoreToQuality(scorePct) {
  if (typeof scorePct !== "number" || isNaN(scorePct)) return 0;
  if (scorePct >= 90) return 5;
  if (scorePct >= 75) return 4;
  if (scorePct >= 60) return 3;
  if (scorePct >= 40) return 2;
  if (scorePct >= 20) return 1;
  return 0;
}

/**
 * computeNextReview(note, scorePct)
 * - note: object that can contain ef, intervalDays, reviewHistory (array of {score, createdAt})
 * - scorePct: 0..100
 *
 * Returns safe object containing:
 * { nextReviewAt (ms), ef (number), intervalDays (number), lastReviewedAt (ms), reason (string) }
 */
export function computeNextReview(note = {}, scorePct = 0) {
  const now = Date.now();
  const q = scoreToQuality(scorePct);

  // defaults
  let ef = typeof note.ef === "number" ? note.ef : 2.5; // ease factor
  let intervalDays =
    typeof note.intervalDays === "number" ? note.intervalDays : 0;

  // last reviewed timestamp - use 'now'
  const lastReviewedAt = now;

  // SM-2 EF update:
  // ef' = ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  // ensure bounds
  const efDelta = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
  ef = clamp(ef + efDelta, 1.3, 4.5);

  // SM-2 base interval policy
  // Note: standard SM-2:
  // - if q < 3 -> repeat next day (1)
  // - if no history -> 1
  // - if 1 prior interval -> 3
  // - else interval = round(prevInterval * ef)
  const history = Array.isArray(note.reviewHistory) ? note.reviewHistory : [];

  if (q < 3) {
    intervalDays = 1;
  } else {
    // if first review ever
    if (!history.length || intervalDays === 0) {
      intervalDays = 1;
    } else if (history.length === 1) {
      // second successful review
      intervalDays = 3;
    } else {
      // normal progression
      intervalDays = Math.max(1, Math.round(intervalDays * ef));
    }
  }

  // ADAPTIVE ADJUSTMENT (heuristics)
  // Use recent scores to slightly modulate interval length
  const lastScores = history
    .slice(-5)
    .map((r) => (typeof r.score === "number" ? r.score : null))
    .filter((s) => s !== null);

  let adjustmentFactor = 1.0;
  const reasonParts = [];

  if (lastScores.length) {
    const avgRecent =
      lastScores.reduce((a, b) => a + b, 0) / lastScores.length;

    // If consistently high performance, extend interval
    if (avgRecent >= 85 && scorePct >= 85) {
      adjustmentFactor += 0.25;
      reasonParts.push("Skor konsisten tinggi → interval diperpanjang.");
    } else if (avgRecent >= 70 && scorePct >= 75) {
      adjustmentFactor += 0.12;
      reasonParts.push("Pemahaman stabil → interval sedikit diperpanjang.");
    } else if (avgRecent <= 50 || scorePct < 50) {
      adjustmentFactor -= 0.4;
      reasonParts.push("Skor rendah → interval dipersingkat untuk review cepat.");
    } else if (avgRecent < scorePct) {
      adjustmentFactor += 0.06;
      reasonParts.push("Performa membaik → interval naik sedikit.");
    } else if (avgRecent > scorePct + 10) {
      adjustmentFactor -= 0.18;
      reasonParts.push("Performa menurun → interval dikurangi.");
    }
  } else {
    reasonParts.push("Review awal → model adaptif dasar.");
  }

  // Difficulty heuristic: long notes slightly reduce interval
  if ((note.text || "").length > 800) {
    adjustmentFactor -= 0.06;
    reasonParts.push("Catatan panjang → interval sedikit dikurangi.");
  }

  // Category heuristic: technical topics may require slightly more frequent reviews
  const category = (note.category || "").toLowerCase();
  if (
    category.includes("web") ||
    category.includes("program") ||
    category.includes("code") ||
    category.includes("algorit")
  ) {
    adjustmentFactor -= 0.04;
    reasonParts.push("Topik teknis → interval sedikit diperpendek.");
  }

  adjustmentFactor = clamp(adjustmentFactor, 0.5, 1.6);
  intervalDays = Math.max(1, Math.round(intervalDays * adjustmentFactor));

  // Minimum interval for perfect quality
  if (q === 5 && intervalDays < 2) intervalDays = 2;

  const nextReviewAt = lastReviewedAt + intervalDays * 24 * 60 * 60 * 1000;

  const reason = reasonParts.length
    ? reasonParts.join(" ")
    : "Auto-adjusted by adaptive model.";

  return {
    nextReviewAt,
    ef,
    intervalDays,
    lastReviewedAt,
    reason,
  };
}

/**
 * simulateSchedule(scoresArray, opts)
 *
 * Simulate a sequence of reviews and return the schedule steps.
 * - scoresArray: [number] (0-100) sequence of scores in chronological order (older -> newer)
 * - opts:
 *    - startDate: ms timestamp (default now)
 *    - initialState: optional initial note state { ef, intervalDays, reviewHistory }
 *
 * Returns:
 * {
 *   steps: [
 *     { index, score, quality, efBefore, efAfter, intervalBefore, intervalAfter, nextReviewAt, lastReviewedAt, reason }
 *   ],
 *   finalState: { ef, intervalDays, reviewHistory, nextReviewAt, lastReviewedAt }
 * }
 */
export function simulateSchedule(scoresArray = [], opts = {}) {
  const start = typeof opts.startDate === "number" ? opts.startDate : Date.now();
  const initial = opts.initialState || {};

  // copy initial state safely
  let ef = typeof initial.ef === "number" ? initial.ef : 2.5;
  let intervalDays =
    typeof initial.intervalDays === "number" ? initial.intervalDays : 0;
  let history = Array.isArray(initial.reviewHistory)
    ? [...initial.reviewHistory]
    : [];

  const steps = [];

  // Simulate each review in provided order
  let currentTime = start;
  for (let i = 0; i < scoresArray.length; i++) {
    const score = typeof scoresArray[i] === "number" ? scoresArray[i] : 0;
    const quality = scoreToQuality(score);

    // remember ef before change
    const efBefore = ef;
    const intervalBefore = intervalDays;

    // Build a temporary note object like real doc
    const noteLike = {
      ef,
      intervalDays,
      reviewHistory: history.slice(),
      text: initial.text || "",
      category: initial.category || "",
    };

    const result = computeNextReview(noteLike, score);

    // apply returned values as new state
    ef = result.ef;
    intervalDays = result.intervalDays;
    const lastReviewedAt = result.lastReviewedAt ?? currentTime;
    const nextReviewAt = result.nextReviewAt ?? (lastReviewedAt + intervalDays * 24 * 60 * 60 * 1000);

    const step = {
      index: i + 1,
      score,
      quality,
      efBefore,
      efAfter: ef,
      intervalBefore,
      intervalAfter: intervalDays,
      lastReviewedAt,
      nextReviewAt,
      reason: result.reason,
    };

    // push to history
    history = history.concat([
      {
        createdAt: lastReviewedAt,
        score,
        ef: ef,
        intervalDays,
        nextReviewAt,
      },
    ]);

    steps.push(step);

    // advance currentTime to nextReviewAt (simulate user reviewing at recommended times)
    currentTime = nextReviewAt;
  }

  const finalState = {
    ef,
    intervalDays,
    reviewHistory: history,
    nextReviewAt: history.length ? history[history.length - 1].nextReviewAt : null,
    lastReviewedAt: history.length ? history[history.length - 1].createdAt : null,
  };

  return { steps, finalState };
}

/* ==== Example usage (developer notes):
import { simulateSchedule } from './services/forgettingService';

const { steps, finalState } = simulateSchedule([85, 92, 70], { startDate: Date.now() });
// steps array contains each simulated review's efBefore/After, intervals and nextReviewAt
*/

/* Export default helper (optional) */
export default {
  computeNextReview,
  simulateSchedule,
};
