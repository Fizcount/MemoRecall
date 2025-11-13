import React, { useState } from "react";

const NoteItem = ({ note, onDelete, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(note.title);
  const [editedContent, setEditedContent] = useState(note.content);

  const handleUpdate = () => {
    onUpdate(note.id, editedTitle, editedContent);
    setIsEditing(false);
  };

  return (
    <div className="bg-white shadow-md rounded-xl p-5 border border-gray-200 relative transition hover:shadow-lg">
      <h3 className="text-lg font-semibold text-gray-800">{note.title}</h3>
      <p className="text-gray-600 mt-1 whitespace-pre-line">{note.content}</p>

      <div className="mt-3 flex gap-2">
        <button
          onClick={() => setIsEditing(true)}
          className="bg-blue-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-blue-600 transition"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(note.id)}
          className="bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:bg-red-600 transition"
        >
          Hapus
        </button>
      </div>

      {/* Modal Edit */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-96">
            <h2 className="text-lg font-semibold mb-3">Edit Catatan</h2>
            <input
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              className="w-full p-2 border rounded-lg mb-2"
              placeholder="Judul baru..."
            />
            <textarea
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              className="w-full p-2 border rounded-lg mb-3 h-24"
              placeholder="Isi baru..."
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsEditing(false)}
                className="px-3 py-1 text-sm rounded-lg border border-gray-300 hover:bg-gray-100"
              >
                Batal
              </button>
              <button
                onClick={handleUpdate}
                className="px-3 py-1 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NoteItem;
