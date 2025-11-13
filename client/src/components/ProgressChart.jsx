// src/components/ProgressChart.jsx
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement);

export default function ProgressChart({ tests }) {
  if (!tests || tests.length === 0) return null;

  const labels = tests.map((t, i) => `Tes ${i + 1}`);
  const scores = tests.map((t) => t.result?.score ?? 0);

  const data = {
    labels,
    datasets: [
      {
        label: "Score",
        data: scores,
        borderColor: "#4f46e5",
        backgroundColor: "#a5b4fc",
        tension: 0.3,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { y: { min: 0, max: 100 } },
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow mt-6">
      <h3 className="font-semibold mb-3">📈 Perkembangan Pemahaman</h3>
      <Line data={data} options={options} />
    </div>
  );
}
