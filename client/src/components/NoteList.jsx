import React from "react";
import NoteItem from "./NoteItem";

export default function NoteList({ notes, onDeleteNote, onUpdateNote }) {
  return (
    <>
      {notes.length === 0 ? (
        <p className="text-center text-gray-500 col-span-full">
          Belum ada catatan 😴
        </p>
      ) : (
        notes.map((note) => (
          <NoteItem
            key={note.id}
            note={note}
            onDelete={onDeleteNote}
            onUpdate={onUpdateNote}
          />
        ))
      )}
    </>
  );
}
