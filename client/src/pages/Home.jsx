// src/pages/Home.jsx
import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { db } from "../services/firebaseConfig";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import AddNoteModal from "../components/AddNoteModal";

export default function Home() {
  const [notes, setNotes] = useState([]);
  const [filtered, setFiltered] = useState([]); // <- hasil filter
  const [openAdd, setOpenAdd] = useState(false);
  const [search, setSearch] = useState(""); // <- SEARCH INPUT

  const notesCollection = collection(db, "notes");

  // TERIMA EVENT "open-add-note" dari NAVBAR
  useEffect(() => {
    const openAddListener = () => setOpenAdd(true);
    window.addEventListener("open-add-note", openAddListener);
    return () => window.removeEventListener("open-add-note", openAddListener);
  }, []);

  // AMBIL DATA CATATAN
  const fetchNotes = useCallback(async () => {
    const snap = await getDocs(notesCollection);
    const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

    setNotes(data);
    setFiltered(data); // set default filtered = full list
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // SEARCH FILTER (REALTIME)
  useEffect(() => {
    const lower = search.toLowerCase();
    const result = notes.filter((n) => n.text.toLowerCase().includes(lower));
    setFiltered(result);
  }, [search, notes]);

  // HAPUS CATATAN
  const deleteNote = async (id) => {
    if (!confirm("Yakin hapus catatan ini?")) return;
    await deleteDoc(doc(db, "notes", id));
    fetchNotes();
  };

  return (
    <div>
      {/* PAGE TITLE */}
      <h2 className="text-2xl font-semibold text-indigo-800 mb-4">Home</h2>

      {/* SEARCH BAR */}
      <div className="w-full mb-5">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 Cari catatan..."
          className="
            w-full px-4 py-2 rounded-xl 
            bg-white shadow-sm border
            focus:ring-2 focus:ring-indigo-400
          "
        />
      </div>

      {/* CATATAN LIST */}
      {/* CATATAN LIST */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
        {filtered.map((n) => (
          <div
            key={n.id}
            className="
        relative overflow-hidden group
        p-5 rounded-2xl border
        bg-white/60 backdrop-blur-xl
        border-indigo-100 shadow-lg
        transition-all duration-300
        hover:shadow-2xl hover:-translate-y-1
        hover:border-indigo-300
      "
          >
            {/* ORNAMENT BUBBLE */}
            <div className="absolute -top-8 -left-8 w-28 h-28 bg-indigo-300/30 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-purple-300/20 rounded-full blur-3xl"></div>

            {/* ICON + CATEGORY */}
            <div className="flex items-center gap-2 mb-3 relative z-10">
              <span className="text-xl">{n.icon || "📝"}</span>
              <span className="text-sm font-medium text-indigo-700 bg-indigo-100/50 px-2 py-1 rounded-lg">
                {n.category || "General"}
              </span>
            </div>

            {/* TITLE + PREVIEW */}
            <h3 className="text-lg font-semibold text-gray-900 mb-1 relative z-10">
              {n.text.length > 60 ? n.text.slice(0, 60) + "..." : n.text}
            </h3>

            <p className="text-xs text-gray-500 relative z-10">ID: {n.id}</p>

            {/* BUTTONS */}
            <div className="flex gap-3 mt-5 relative z-10">
              <Link
                to={`/note/${n.id}`}
                className="
            px-4 py-1.5 text-sm rounded-lg 
            bg-indigo-600 text-white
            hover:bg-indigo-700
            shadow-md shadow-indigo-300/40
            active:scale-95 transition
          "
              >
                Buka
              </Link>

              <button
                onClick={() => deleteNote(n.id)}
                className="
            px-4 py-1.5 text-sm rounded-lg
            bg-red-100 text-red-600
            hover:bg-red-200
            active:scale-95 transition
          "
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL TAMBAH CATATAN */}
      <AddNoteModal
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        fetchNotes={fetchNotes}
      />
    </div>
  );
}
