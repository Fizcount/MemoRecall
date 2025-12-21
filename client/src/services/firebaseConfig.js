// src/services/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCYlCw1A1mihc7LBgJMHrIBZ5cR7ovoa7o",
  authDomain: "memorecall-dev-a10d4.firebaseapp.com",
  projectId: "memorecall-dev-a10d4",
  storageBucket: "memorecall-dev-a10d4.firebasestorage.app",
  messagingSenderId: "917426718545",
  appId: "1:917426718545:web:d321a3bf147e8239663570",
};

// JANGAN TARUH IMPORT LAIN SEBELUM INI
// JANGAN TARUH EXPORT SEBELUM INI

// **INI HARUS PALING AWAL SEBELUM FIRESTORE AUTH**
const app = initializeApp(firebaseConfig);

// BARU boleh init Firestore & Auth
const db = getFirestore(app);
const auth = getAuth(app);

// EXPORT DALAM SATU BLOK INI SAJA
export { app, db, auth };
