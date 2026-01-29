// src/services/aiService.js

/* ================= CONFIG ================= */

// GANTI MODEL CUKUP DI SINI
const MODELS = {
  summary: "tngtech/deepseek-r1t2-chimera:free",
  quiz: "tngtech/deepseek-r1t2-chimera:free",
  classify: "tngtech/deepseek-r1t2-chimera:free",
  test: "tngtech/deepseek-r1t2-chimera:free",
};

// Provider default
const PROVIDER = "openrouter";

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

/* ================= NEW FEATURE: RAPID FIRE ================= */

export async function generateRapidFireQuestions(noteContent) {
  // Batasi konteks agar hemat token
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

  // Karena DeepSeek sering mengirim tag <think>, kita bersihkan dulu
  return parseDeepSeekJson(response);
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

/**
 * Khusus untuk model DeepSeek/Reasoning yang sering menyertakan
 * tag <think>...</think> dan markdown blok.
 */
function parseDeepSeekJson(rawText) {
  try {
    // 1. Hapus tag <think>...</think> jika ada
    let cleanText = rawText.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();

    // 2. Hapus markdown code blocks jika ada (```json ... ```)
    cleanText = cleanText.replace(/```json|```/gi, "").trim();

    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Gagal parse JSON dari DeepSeek:", error);
    return []; // Return array kosong agar app tidak crash
  }
}
