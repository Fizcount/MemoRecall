// src/pages/Notes.jsx
import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { db, auth } from "../services/firebaseConfig";
import {
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";
import AddNoteModal from "../components/AddNoteModal";

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [openAdd, setOpenAdd] = useState(false);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  // delete modal
  const [deleteId, setDeleteId] = useState(null);

  const navigate = useNavigate();
  const currentUser = auth.currentUser;

  /* ================= FETCH NOTES ================= */
  const fetchNotes = useCallback(async () => {
    if (!currentUser) return;

    setLoading(true);
    try {
      const notesCollection = collection(db, "notes");
      const qUser = query(
        notesCollection,
        where("owner", "==", currentUser.uid)
      );

      const snap = await getDocs(qUser);
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

      data.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setNotes(data);
    } catch (err) {
      console.error("fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  /* ================= DELETE NOTE ================= */
  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteDoc(doc(db, "notes", deleteId));
      setNotes((prev) => prev.filter((n) => n.id !== deleteId));
      setDeleteId(null);
    } catch (error) {
      console.error("Gagal menghapus:", error);
      alert("Gagal menghapus catatan.");
    }
  };

  /* ================= SEARCH ================= */
  const filteredNotes = useMemo(() => {
    const qLower = q.trim().toLowerCase();
    if (!qLower) return notes;
    return notes.filter((n) => {
      return (
        (n.text || "").toLowerCase().includes(qLower) ||
        (n.category || "").toLowerCase().includes(qLower)
      );
    });
  }, [q, notes]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:px-6 sm:py-8">
      {/* ================= HEADER & TOOLBAR ================= */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          {/* JUDUL HALAMAN: Diperkecil jadi text-2xl */}
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">
            Catatan Saya
          </h2>
          <p className="text-sm text-gray-500 mt-1 font-medium">
            Kelola {notes.length} catatan dan ide belajarmu.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* SEARCH BAR GLASS */}
          <div className="relative flex-1 md:w-64 group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-4 w-4 text-gray-400 group-focus-within:text-indigo-600 transition-colors"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari kata kunci..."
              className="
                block w-full pl-10 pr-3 py-2
                rounded-xl
                bg-white/40 backdrop-blur-md 
                border border-white/60
                text-sm text-gray-800 placeholder-gray-400
                shadow-sm
                focus:outline-none focus:bg-white/60 focus:ring-2 focus:ring-indigo-300/50 focus:border-white/80
                transition-all duration-300
              "
            />
          </div>

          {/* ADD BUTTON */}
          <button
            onClick={() => setOpenAdd(true)}
            className="
              flex items-center justify-center gap-2
              px-4 py-2 rounded-xl
              bg-indigo-600 hover:bg-indigo-700
              text-white text-sm font-medium
              shadow-lg shadow-indigo-500/20
              active:scale-95 transition-all border border-transparent
            "
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            <span className="hidden sm:inline">Buat Baru</span>
          </button>
        </div>
      </div>

      {/* ================= CONTENT GRID ================= */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <NoteSkeleton key={i} />
          ))}
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center rounded-3xl bg-white/30 backdrop-blur-md border border-white/50 shadow-sm">
          <div className="w-14 h-14 bg-white/60 rounded-full flex items-center justify-center shadow-inner mb-4 text-2xl">
            📝
          </div>
          <h3 className="text-base font-semibold text-gray-800">
            Belum ada catatan
          </h3>
          <p className="text-gray-500 text-xs mt-1 max-w-xs mx-auto">
            Mulai tulis ide atau pelajaran barumu hari ini.
          </p>
          <button
            onClick={() => setOpenAdd(true)}
            className="mt-4 text-indigo-600 font-semibold text-xs hover:underline"
          >
            Buat catatan pertama →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredNotes.map((n) => (
            <NoteCard
              key={n.id}
              note={n}
              onClick={() => navigate(`/note/${n.id}`)}
              onDelete={() => setDeleteId(n.id)}
            />
          ))}
        </div>
      )}

      {/* ================= MODALS ================= */}
      <AddNoteModal
        open={openAdd}
        onClose={() => {
          setOpenAdd(false);
          fetchNotes();
        }}
        fetchNotes={fetchNotes}
      />

      {/* GLASSY DELETE CONFIRMATION MODAL */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-[2px] transition-opacity">
          <div
            className="
            bg-white/80 backdrop-blur-xl 
            rounded-2xl p-6 w-full max-w-xs 
            shadow-2xl border border-white/60
            scale-100 transition-transform
          "
          >
            <h3 className="text-base font-bold text-gray-900 mb-2">
              Hapus Catatan?
            </h3>
            <p className="text-xs text-gray-500 mb-5 leading-relaxed">
              Catatan ini akan dihapus permanen dan tidak bisa dikembalikan.
            </p>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteId(null)}
                className="px-3 py-2 text-xs font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                className="px-3 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-md transition"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= SUB-COMPONENTS (GLASS THEME - SMALLER FONTS) ================= */

function NoteCard({ note, onClick, onDelete }) {
  const dateStr = note.createdAt
    ? new Date(note.createdAt).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Baru saja";

  return (
    <article
      onClick={onClick}
      className="
        group relative flex flex-col justify-between
        bg-gradient-to-br from-white/70 to-white/40
        backdrop-blur-md
        border border-white/60
        rounded-2xl p-5
        shadow-sm hover:shadow-md
        hover:scale-[1.01] hover:border-indigo-100
        transition-all duration-200 ease-out cursor-pointer
        h-full
      "
    >
      <div>
        {/* HEADER KARTU */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/60 shadow-sm border border-white/50 text-base">
              {note.icon || "📝"}
            </span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50/50 text-indigo-600 border border-indigo-50/50">
              {note.category || "General"}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="
              text-gray-300 hover:text-red-500
              p-1.5 rounded-full hover:bg-red-50
              transition-all duration-200 opacity-0 group-hover:opacity-100
              focus:opacity-100
            "
            title="Hapus"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>

        {/* JUDUL KARTU: Diperkecil jadi text-base font-semibold */}
        <h3 className="text-base font-semibold text-gray-800 mb-1 line-clamp-1 leading-snug group-hover:text-indigo-700 transition-colors">
          {note.text.split("\n")[0].substring(0, 40) || "Catatan Tanpa Judul"}
        </h3>

        {/* ISI KARTU: Text-xs atau text-sm yang tipis */}
        <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed">
          {note.text}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100/50 flex items-center justify-between">
        <span className="text-[10px] text-gray-400 font-medium">{dateStr}</span>
      </div>
    </article>
  );
}

function NoteSkeleton() {
  return (
    <div className="bg-white/40 backdrop-blur-sm rounded-2xl p-5 border border-white/40 shadow-sm animate-pulse h-40">
      <div className="flex justify-between mb-4">
        <div className="w-8 h-8 bg-white/50 rounded-lg"></div>
        <div className="w-16 h-5 bg-white/50 rounded-md"></div>
      </div>
      <div className="h-4 bg-white/50 rounded w-3/4 mb-3"></div>
      <div className="space-y-2">
        <div className="h-2 bg-white/40 rounded w-full"></div>
        <div className="h-2 bg-white/40 rounded w-full"></div>
      </div>
    </div>
  );
}
