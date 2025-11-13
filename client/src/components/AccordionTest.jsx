import { useState } from "react";
import { db } from "../services/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";

export default function AccordionTest({ test, noteId }) {
  const [open, setOpen] = useState(false);

  const deleteTest = async () => {
    if (!confirm("Hapus tes ini?")) return;

    const ref = doc(db, "notes", noteId);
    const snap = await getDoc(ref);
    const data = snap.data();

    const newTests = data.understandingTests.filter((t) => t.id !== test.id);

    await updateDoc(ref, { understandingTests: newTests });

    location.reload(); // refresh
  };

  return (
    <div className="bg-yellow-50 rounded border border-yellow-200">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex justify-between p-3 text-left font-medium"
      >
        <span>
          Tes — {new Date(test.createdAt).toLocaleString()}
          {"  "}({test.result.score}%)
        </span>

        <span>{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="p-4 border-t border-yellow-200 text-sm leading-relaxed">
          <p>
            <strong>Score:</strong> {test.result.score}%
          </p>
          <p className="mt-1">
            <strong>Strengths:</strong> {test.result.strengths}
          </p>
          <p className="mt-1">
            <strong>Weaknesses:</strong> {test.result.weaknesses}
          </p>
          <p className="mt-1">
            <strong>Advice:</strong> {test.result.advice}
          </p>

          <button
            className="mt-3 px-3 py-1 bg-red-500 text-white rounded"
            onClick={deleteTest}
          >
            Hapus Tes
          </button>
        </div>
      )}
    </div>
  );
}
