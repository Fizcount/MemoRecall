// Forgetting curve math model (Ebbinghaus + EF-based)
export function generateForgettingCurve(ef = 2.5, days = 7) {
  const k = 1 / (ef * 1.7);

  const data = [];
  for (let day = 0; day <= days; day++) {
    const retention = Math.exp(-k * day);
    data.push({
      day,
      retention: Math.round(retention * 100)
    });
  }

  return data;
}
