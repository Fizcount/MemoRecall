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
  const [loading, setLoading] = useState(false);

  // delete modal
  const [deleteId, setDeleteId] = useState(null);

  const navigate = useNavigate();

  const notesCollection = collection(db, "notes");
  const filteredByUser = query(
    notesCollection,
    where("owner", "==", auth.currentUser?.uid || null)
  );

  /* ================= FETCH NOTES ================= */
  const fetchNotes = useCallback(async () => {
    if (!auth.currentUser) return;

    setLoading(true);
    try {
      const snap = await getDocs(filteredByUser);
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      data.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setNotes(data);
    } catch (err) {
      console.error("fetch error:", err);
    }
    setLoading(false);
  }, [auth.currentUser]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  /* ================= DELETE NOTE ================= */
  const confirmDelete = async () => {
    if (!deleteId) return;
    await deleteDoc(doc(db, "notes", deleteId));
    setDeleteId(null);
    fetchNotes();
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
    <div className="max-w-6xl mx-auto px-3 py-4 sm:px-6 sm:py-6">
      {/* ================= HEADER ================= */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 sm:mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-indigo-800">
            Notes
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Semua catatan milikmu — klik kartu untuk membuka.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* SEARCH DESKTOP */}
          <div className="hidden sm:flex items-center bg-white border rounded-lg px-3 py-1 shadow-sm">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari catatan..."
              className="outline-none text-sm w-48"
            />
          </div>

          <button
            onClick={() => setOpenAdd(true)}
            className="
              px-4 py-2 text-sm
              bg-indigo-600 text-white rounded-lg shadow
              hover:bg-indigo-700 active:scale-95 transition
            "
          >
            + Tambah
          </button>
        </div>
      </div>

      {/* SEARCH MOBILE */}
      <div className="sm:hidden mb-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari catatan..."
          className="w-full px-3 py-2 text-sm rounded-lg border outline-none"
        />
      </div>

      {/* ================= LIST ================= */}
      {loading ? (
        <div className="text-center py-10 text-gray-500 animate-pulse">
          Memuat catatan...
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          Belum ada catatan.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {filteredNotes.map((n) => (
            <article
              key={n.id}
              onClick={() => navigate(`/note/${n.id}`)}
              className="
                relative cursor-pointer
                bg-white/90 backdrop-blur-sm
                rounded-xl sm:rounded-2xl
                p-4 sm:p-5
                shadow-md border border-indigo-50
                transition
                hover:shadow-xl hover:-translate-y-0.5
              "
            >
              {/* DELETE ICON */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setDeleteId(n.id);
                }}
                className="
                  group absolute top-3 right-3
                  w-8 h-8
                  flex items-center justify-center
                  rounded-full
                  bg-red-50 text-red-600
                  hover:bg-red-100
                  active:scale-90
                  transition
                "
              >
                {/* tooltip */}
                <span
                  className="
                    pointer-events-none
                    absolute -top-7 right-0
                    bg-black text-white text-[10px]
                    px-2 py-0.5 rounded
                    opacity-0 group-hover:opacity-100
                    transition
                  "
                >
                  Hapus
                </span>

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 7h12M9 7V4h6v3M10 11v6M14 11v6M5 7l1 14h12l1-14"
                  />
                </svg>
              </button>

              {/* HEADER */}
              <div className="flex items-center gap-2 mb-2">
                <div className="w-9 h-9 bg-indigo-50 rounded-full flex items-center justify-center text-lg">
                  {n.icon || "📝"}
                </div>
                <div>
                  <div className="text-xs font-medium text-indigo-600">
                    {n.category || "General"}
                  </div>
                  <div className="text-[11px] text-gray-400">
                    {n.createdAt
                      ? new Date(n.createdAt).toLocaleDateString()
                      : ""}
                  </div>
                </div>
              </div>

              {/* CONTENT */}
              <h3 className="text-sm sm:text-lg font-semibold text-gray-800 mb-1 line-clamp-2">
                {n.text}
              </h3>

              <p className="text-xs sm:text-sm text-gray-600 line-clamp-3 whitespace-pre-wrap">
                {n.text}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* ================= ADD NOTE MODAL ================= */}
      <AddNoteModal
        open={openAdd}
        onClose={() => {
          setOpenAdd(false);
          setTimeout(fetchNotes, 400);
        }}
        fetchNotes={fetchNotes}
      />

      {/* ================= DELETE CONFIRM MODAL ================= */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl p-5 w-full max-w-sm shadow-lg">
            <h3 className="text-lg font-semibold mb-2">Hapus Catatan?</h3>
            <p className="text-sm text-gray-600 mb-4">
              Catatan ini akan dihapus permanen.
            </p>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 text-sm bg-gray-100 rounded-lg"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg"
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
