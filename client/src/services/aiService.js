// src/services/aiService.js

/* ================= CONFIG ================= */

// GANTI MODEL CUKUP DI SINI
const MODELS = {
  summary: "xiaomi/mimo-v2-flash:free",
  quiz: "xiaomi/mimo-v2-flash:free",
  classify: "xiaomi/mimo-v2-flash:free",
  test: "xiaomi/mimo-v2-flash:free",
};

// Provider default
const PROVIDER = "openrouter";
// nanti bisa: "gemini", "openrouter"

/* ================= CORE ================= */

export async function generateAI({ type, prompt }) {

  if (!prompt) throw new Error("Prompt kosong");
  if (!MODELS[type]) throw new Error(`Model type "${type}" tidak terdaftar`);

  switch (PROVIDER) {
    case "openrouter":
      return callOpenRouter({
        model: MODELS[type],
        prompt,
      });

    case "gemini":
      return callGemini({ prompt });

    default:
      throw new Error("AI provider tidak dikenal");
  }
}

/* ================= PROVIDERS ================= */

async function callOpenRouter({ model, prompt }) {
  const API_KEY = import.meta.env.VITE_OPENROUTER_KEY;

  const resp = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:5173",
      "X-Title": "MemoRecall",
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
    }),
  });

  const data = await resp.json();
  return data?.choices?.[0]?.message?.content ?? "";
}

/* ================= OPTIONAL (GEMINI BACKUP) ================= */

async function callGemini({ prompt }) {
  const API_KEY = import.meta.env.VITE_GEMINI_KEY;

  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    }
  );

  const data = await resp.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}
