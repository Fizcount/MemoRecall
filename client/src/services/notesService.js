import { db } from "./firebaseConfig";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";

const notesCollection = collection(db, "notes");

export const addNote = async (note) => {
  await addDoc(notesCollection, note);
};

export const getNotes = async () => {
  const snapshot = await getDocs(notesCollection);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const deleteNote = async (id) => {
  const noteRef = doc(db, "notes", id);
  await deleteDoc(noteRef);
};

export const updateNote = async (id, updatedNote) => {
  const noteRef = doc(db, "notes", id);
  await updateDoc(noteRef, updatedNote);
};
