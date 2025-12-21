// src/components/ReviewNotifier.jsx
import { useEffect, useState } from "react";
import { db, auth } from "../services/firebaseConfig";
import { collection, query, where, getDocs } from "firebase/firestore";

export default function ReviewNotifier() {
  const [due, setDue] = useState([]);

  useEffect(() => {
    let mounted = true;
    const checkDue = async () => {
      if (!auth.currentUser) {
        setDue([]);
        return;
      }
      try {
        const notesRef = collection(db, "notes");
        const q = query(notesRef, where("owner", "==", auth.currentUser.uid));
        const snap = await getDocs(q);
        const now = Date.now();
        const soon = [];
        snap.docs.forEach((d) => {
          const n = d.data();
          if (n.nextReviewAt && n.nextReviewAt <= now) {
            soon.push({ id: d.id, text: (n.text || "").slice(0, 120) });
          }
        });
        if (mounted) setDue(soon);
        // browser notification
        if (
          soon.length &&
          "Notification" in window &&
          Notification.permission === "granted"
        ) {
          soon.forEach((item) => {
            new Notification("Waktunya review: MemoRecall", {
              body: item.text,
            });
          });
        }
      } catch (err) {
        console.error("checkDue error", err);
      }
    };

    // request permission once
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission().catch(() => {});
    }

    // initial check + interval
    checkDue();
    const t = setInterval(checkDue, 1000 * 60 * 5); // every 5 minutes

    return () => {
      mounted = false;
      clearInterval(t);
    };
  }, []);

  if (!due.length) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className="bg-white border rounded-lg p-3 shadow">
        <div className="text-sm font-semibold mb-1">Review due now</div>
        <ul className="text-xs">
          {due.slice(0, 5).map((d) => (
            <li key={d.id} className="mb-1">
              {d.text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
