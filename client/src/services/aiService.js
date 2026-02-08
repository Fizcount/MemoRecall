// src/services/aiService.js

/* ================= CONFIG ================= */

const priority1 = "nvidia/nemotron-3-nano-30b-a3b:free";
const priority2 = "nvidia/nemotron-nano-9b-v2:free";
const priority3 = "tngtech/deepseek-r1t2-chimera:free";

// list fallback berlapis
const MODEL_PRIORITY = [priority1, priority2, priority3];

const MODELS = {
  summary: priority1,
  quiz: priority1,
  classify: priority1,
  test: priority1,
};

const PROVIDER = "openrouter";

// delay helper
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* ================= CORE ================= */

export async function generateAI({ type, prompt }) {
  if (!prompt) throw new Error("Prompt kosong");
  if (!MODELS[type]) throw new Error(`Model type "${type}" tidak terdaftar`);

  switch (PROVIDER) {
    case "openrouter":
      return await callOpenRouterWithFallback({
        prompt,
        startModel: MODELS[type],
      });

    case "gemini":
      return callGemini({ prompt });

    default:
      throw new Error("AI provider tidak dikenal");
  }
}

/* ================= NEW FEATURE: RAPID FIRE ================= */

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
  // urutan model: startModel dulu, lalu sisanya dari MODEL_PRIORITY
  const modelsToTry = [
    startModel,
    ...MODEL_PRIORITY.filter((m) => m !== startModel),
  ];

  let lastError = null;

  for (let i = 0; i < modelsToTry.length; i++) {
    const model = modelsToTry[i];

    try {
      console.log(`Mencoba model: ${model}`);
      return await callOpenRouter({ model, prompt });
    } catch (err) {
      lastError = err;
      console.error(`Model gagal (${model}):`, err.message);

      // kalau rate limit, tunggu sebentar sebelum lanjut model lain
      if (
        err.message.includes("429") ||
        err.message.includes("RATE_LIMIT_429")
      ) {
        await sleep(2500);
      }

      // lanjut ke model berikutnya
      continue;
    }
  }

  // kalau semua gagal, jangan crash parah
  console.error("Semua model fallback gagal:", lastError);

  return `{"error":"Semua model AI sedang error / limit. Coba lagi nanti."}`;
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

  if (resp.status === 429) {
    throw new Error("RATE_LIMIT_429");
  }

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`OpenRouter Error: ${resp.status} | ${errText}`);
  }

  const data = await resp.json();
  return data?.choices?.[0]?.message?.content ?? "";
}

async function callGemini({ prompt }) {
  const API_KEY = import.meta.env.VITE_GEMINI_KEY;

  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    },
  );

  const data = await resp.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

/* ================= HELPERS ================= */

function parseAIJson(rawText) {
  try {
    let cleanText = rawText.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();

    const jsonMatch = cleanText.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    cleanText = jsonMatch ? jsonMatch[0] : cleanText;

    cleanText = cleanText.replace(/```json|```/gi, "").trim();

    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Gagal parse JSON AI:", error);
    return [];
  }
}
