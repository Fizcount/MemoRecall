import React, { useState } from "react";

export default function NoteForm({ onAddNote }) {
  const [note, setNote] = useState({ title: "", content: "" });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!note.title || !note.content) return;
    onAddNote(note);
    setNote({ title: "", content: "" });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white shadow-md rounded-2xl p-5 border border-amber-100"
    >
      <input
        type="text"
        placeholder="Judul catatan..."
        value={note.title}
        onChange={(e) => setNote({ ...note, title: e.target.value })}
        className="w-full p-2 mb-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
      />
      <textarea
        placeholder="Isi catatan..."
        value={note.content}
        onChange={(e) => setNote({ ...note, content: e.target.value })}
        className="w-full p-2 h-24 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
      ></textarea>
      <button
        type="submit"
        className="mt-4 bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2 px-4 rounded-lg transition"
      >
        Simpan
      </button>
    </form>
  );
}
