// src/utils/pdfHelper.js
import * as pdfjsLib from "pdfjs-dist";

// Konfigurasi Worker untuk Vite
// Penting: Ini memastikan PDF.js berjalan lancar di build production
import pdfWorker from "pdfjs-dist/build/pdf.worker.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export async function extractTextFromPDF(file) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let fullText = "";

    // Loop setiap halaman untuk ambil teksnya
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item) => item.str).join(" ");

      fullText += `--- Halaman ${i} ---\n${pageText}\n\n`;
    }

    return fullText;
  } catch (error) {
    console.error("Gagal ekstrak PDF:", error);
    throw new Error("File PDF rusak atau terproteksi password.");
  }
}
