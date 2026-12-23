// src/services/aiService.js

import { AI_PROVIDER, MODEL_PRIORITY, MODELS } from "./aiConfig";

/* ================= HELPERS ================= */

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

/* ================= CORE ================= */

export async function generateAI({ type, prompt }) {
  if (typeof prompt !== "string" || !prompt.trim()) {
    throw new Error("Prompt kosong");
  }

  if (!MODELS[type]) {
    throw new Error(`Model type "${type}" tidak terdaftar`);
  }

  switch (AI_PROVIDER) {
    case "openrouter":
      return callOpenRouterWithFallback({
        prompt,
        startModel: MODELS[type],
      });

    case "gemini":
      return callGemini({ prompt });

    default:
      throw new Error("AI provider tidak dikenal");
  }
}

/* ================= RAPID FIRE ================= */

export async function generateRapidFireQuestions(noteContent) {
  const context = noteContent ? noteContent.slice(0, 3000) : "";

  const prompt = `
BERTINDAK SEBAGAI: Generator Soal Quiz Cepat (Speed Drill).
MATERI: "${context}"

TUGAS: Buat 10-15 soal sangat singkat untuk durasi 30 detik.

KRITERIA:
1. FORMAT: Campuran True/False (60%) dan Pilihan Ganda 3 Opsi (40%).
2. GAYA: To-the-point, maksimal 10-15 kata per soal. Jangan bertele-tele.
3. TOPIK: Fokus ke konsep kunci dan jebakan umum (common misconceptions).

OUTPUT JSON MURNI (Array of Objects):
[
  {
    "id": 1,
    "type": "tf",
    "q": "Pertanyaan True/False disini...",
    "a": true
  },
  {
    "id": 2,
    "type": "mc",
    "q": "Pertanyaan Pilihan Ganda disini...",
    "options": ["Opsi A", "Opsi B", "Opsi C"],
    "correctOption": "Opsi A"
  }
]
  `;

  const response = await generateAI({ type: "quiz", prompt });
  return parseAIJson(response);
}

/* ================= FALLBACK SYSTEM ================= */

async function callOpenRouterWithFallback({ prompt, startModel }) {
  const modelsToTry = [
    startModel,
    ...MODEL_PRIORITY.filter((model) => model !== startModel),
  ];

  let lastError = null;

  for (const model of modelsToTry) {
    try {
      console.log(`Mencoba model: ${model}`);
      const result = await callOpenRouter({ model, prompt });

      if (typeof result === "string" && result.trim()) {
        return result;
      }

      throw new Error("Respons AI kosong");
    } catch (error) {
      lastError = error;
      const message = getErrorMessage(error);

      console.error(`Model gagal (${model}):`, message);

      if (message.includes("429") || message.includes("RATE_LIMIT_429")) {
        await sleep(2500);
      }
    }
  }

  if (import.meta.env.VITE_GEMINI_KEY) {
    try {
      console.warn("Semua OpenRouter gagal, beralih ke fallback Gemini...");
      const geminiResult = await callGemini({ prompt });

      if (typeof geminiResult === "string" && geminiResult.trim()) {
        return geminiResult;
      }

      throw new Error("Respons Gemini kosong");
    } catch (geminiError) {
      console.error(
        "Fallback Gemini juga gagal:",
        getErrorMessage(geminiError),
      );
    }
  }

  console.error("Semua model fallback gagal:", lastError);
  throw new Error("Semua model AI sedang error / limit. Coba lagi nanti.");
}

/* ================= PROVIDERS ================= */

async function callOpenRouter({ model, prompt }) {
  const apiKey = import.meta.env.VITE_OPENROUTER_KEY;
  if (!apiKey) throw new Error("VITE_OPENROUTER_KEY belum diatur");

  const payload = {
    model,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.3,
  };

  if (model.includes("ernie-5.5") || model.includes("ling-3.2-flash")) {
    payload.reasoning = { enabled: false };
  }

  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer":
          typeof window !== "undefined"
            ? window.location.origin
            : "http://localhost:5173",
        "X-Title": "MemoRecall",
      },
      body: JSON.stringify(payload),
    },
  );

  if (response.status === 429) {
    throw new Error("RATE_LIMIT_429");
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter Error: ${response.status} | ${errorText}`);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content ?? "";
}

async function callGemini({ prompt }) {
  const apiKey = import.meta.env.VITE_GEMINI_KEY;
  if (!apiKey) throw new Error("VITE_GEMINI_KEY belum diatur");

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini Error: ${response.status} | ${errorText}`);
  }

  const data = await response.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

/* ================= JSON PARSER ================= */

function parseAIJson(rawText) {
  if (typeof rawText !== "string" || !rawText.trim()) {
    console.error("Respons AI kosong atau bukan teks.");
    return [];
  }

  try {
    let cleanText = rawText
      .replace(/<think>[\\s\\S]*?<\\/think>/gi, "")
      .replace(/```json|\`\`\`/gi, "")
      .trim();

    const jsonMatch = cleanText.match(/(\\[[\\s\\S]*\\]|\\{[\\s\\S]*\\})/);
    if (!jsonMatch) {
      throw new Error("Struktur JSON tidak ditemukan dalam respons AI.");
    }

    const parsed = JSON.parse(jsonMatch[0]);
    if (!Array.isArray(parsed)) {
      throw new Error("Format respons AI harus berupa array JSON.");
    }

    return parsed;
  } catch (error) {
    console.error("Gagal memproses JSON AI:", getErrorMessage(error));
    return [];
  }
}
