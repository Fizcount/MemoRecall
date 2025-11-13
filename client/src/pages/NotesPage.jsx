import React, { useEffect, useState } from "react";
import NoteForm from "../components/NoteForm";
import NoteList from "../components/NoteList";
import {
  getNotes,
  addNote,
  deleteNote,
  updateNote,
} from "../services/notesService";

const NotesPage = () => {
  const [notes, setNotes] = useState([]);

  const loadNotes = async () => {
    const data = await getNotes();
    setNotes(data);
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const handleAdd = async (note) => {
    await addNote(note);
    loadNotes();
  };

  const handleDelete = async (id) => {
    await deleteNote(id);
    loadNotes();
  };

  const handleUpdate = async (id, title, content) => {
    await updateNote(id, { title, content });
    loadNotes();
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <h1 className="text-3xl font-bold mb-5 text-center">🧠 ReMind Notes</h1>
      <NoteForm onAdd={handleAdd} />
      <NoteList notes={notes} onDelete={handleDelete} onUpdate={handleUpdate} />
    </div>
  );
};

export default NotesPage;
