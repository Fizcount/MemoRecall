// Import fungsi dari SDK Firebase
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Konfigurasi Firebase project MemoRecall
const firebaseConfig = {
  apiKey: "AIzaSyCYlCw1A1mihc7LBgJMHrIBZ5cR7ovoa7o",
  authDomain: "memorecall-dev-a10d4.firebaseapp.com",
  projectId: "memorecall-dev-a10d4",
  storageBucket: "memorecall-dev-a10d4.firebasestorage.app",
  messagingSenderId: "917426718545",
  appId: "1:917426718545:web:d321a3bf147e8239663570",
};

// Inisialisasi Firebase App
const app = initializeApp(firebaseConfig);

// Inisialisasi Firestore Database
const db = getFirestore(app);

// Ekspor supaya bisa dipakai di file lain
export { db };
