// src/components/ProtectedRoute.jsx
import { auth } from "../services/firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      console.log("AUTH STATE:", u);
      setUser(u);
    });
    return () => unsub();
  }, []);

  if (user === undefined) {
    return <div className="p-6 text-gray-600">Loading...</div>;
  }

  if (user === null) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
