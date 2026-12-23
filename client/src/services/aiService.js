// src/services/aiService.js

/* ================= CONFIG ================= */

// Urutan model utama hingga fallback terakhir.
const MODEL_PRIORITY = [
  "baidu/ernie-5.5-flash-preview:free",
  "inclusionai/ling-3.2-flash:free",
  "google/gemma-4-26b-a4b-it:free",
  "openrouter/free",
];

const PRIMARY_MODEL = MODEL_PRIORITY[0];

const MODELS = {
  summary: PRIMARY_MODEL,
  quiz: PRIMARY_MODEL,
  classify: PRIMARY_MODEL,
  test: PRIMARY_MODEL,
};

const PROVIDER = "openrouter";

// Delay helper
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
      return await callGemini({ prompt });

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
  const modelsToTry = [
    startModel,
    ...MODEL_PRIORITY.filter((m) => m !== startModel),
  ];

  let lastError = null;

  for (let i = 0; i < modelsToTry.length; i++) {
    const model = modelsToTry[i];

    try {
      console.log(`Mencoba model: ${model}`);
      const result = await callOpenRouter({ model, prompt });

      if (result && result.trim().length > 0) {
        return result;
      }
      throw new Error("Respons AI kosong");
    } catch (err) {
      lastError = err;
      console.error(`Model gagal (${model}):`, err.message);

      if (
        err.message.includes("429") ||
        err.message.includes("RATE_LIMIT_429")
      ) {
        await sleep(2500);
      }

      continue;
    }
  }

  // Fallback terakhir ke Gemini jika semua model OpenRouter gagal
  if (import.meta.env.VITE_GEMINI_KEY) {
    try {
      console.warn("Semua OpenRouter gagal, beralih ke fallback Gemini...");
      return await callGemini({ prompt });
    } catch (geminiErr) {
      console.error("Fallback Gemini juga gagal:", geminiErr.message);
    }
  }

  console.error("Semua model fallback gagal:", lastError);
  throw new Error("Semua model AI sedang error / limit. Coba lagi nanti.");
}

/* ================= PROVIDERS ================= */

async function callOpenRouter({ model, prompt }) {
  const API_KEY = import.meta.env.VITE_OPENROUTER_KEY;
  if (!API_KEY) throw new Error("VITE_OPENROUTER_KEY belum diatur");

  const payload = {
    model,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.3,
  };

  // Matikan reasoning pada model hybrid thinking agar respons JSON lebih cepat
  if (
    model.includes("ernie-5.5") ||
    model.includes("ling-3.2-flash")
  ) {
    payload.reasoning = { enabled: false };
  }

  const resp = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer":
        typeof window !== "undefined"
          ? window.location.origin
          : "http://localhost:5173",
      "X-Title": "MemoRecall",
    },
    body: JSON.stringify(payload),
  });

  if (resp.status === 429) {
    throw new Error("RATE_LIMIT_429");
  }

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`OpenRouter Error: ${resp.status} | ${errText}`);
  }

  const data = await resp.json();
  const content = data?.choices?.[0]?.message?.content;

  // Pastikan respons yang diterima berupa teks.
  return typeof content === "string" ? content : "";
}

async function callGemini({ prompt }) {
  const API_KEY = import.meta.env.VITE_GEMINI_KEY;
  if (!API_KEY) throw new Error("VITE_GEMINI_KEY belum diatur");

  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    },
  );

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Gemini Error: ${resp.status} | ${errText}`);
  }

  const data = await resp.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

/* ================= HELPERS ================= */

function parseAIJson(rawText) {
  try {
    let cleanText = rawText.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();

    const jsonMatch = cleanText.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);
    cleanText = jsonMatch ? jsonMatch[0] : cleanText;

    cleanText = cleanText.replace(/```json|```/gi, "").trim();

    const parsed = JSON.parse(cleanText);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Gagal parse JSON AI:", error);
    return [];
  }
}