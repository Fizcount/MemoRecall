// Centralized AI provider and model configuration.
// Keep model ordering here so fallback behavior is easy to review and update.

export const AI_PROVIDER = "openrouter";

export const MODEL_PRIORITY = [
  "baidu/ernie-5.5-flash-preview:free",
  "inclusionai/ling-3.2-flash:free",
  "google/gemma-4-26b-a4b-it:free",
  "openrouter/free",
];

const PRIMARY_MODEL = MODEL_PRIORITY[0];

export const MODELS = {
  summary: PRIMARY_MODEL,
  quiz: PRIMARY_MODEL,
  classify: PRIMARY_MODEL,
  test: PRIMARY_MODEL,
};
