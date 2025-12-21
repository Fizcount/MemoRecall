const API_KEY = "AIzaSyCNWMl_vs2oWBhvLkClrOdz2cvab2FVzjE";

async function testModels() {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    console.log("📌 Daftar model yang tersedia untuk API key ini:");
    console.table(data.models.map(m => ({
      name: m.name,
      displayName: m.displayName,
      version: m.version,
    })));
  } catch (err) {
    console.error("❌ Error saat cek model:", err);
  }
}

testModels();
