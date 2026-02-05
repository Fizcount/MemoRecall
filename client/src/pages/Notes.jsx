// src/pages/Notes.jsx
import { useEffect, useState, useCallback, useMemo, useRef } from "react";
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

// --- 1. Import Joyride & Config ---
import Joyride, { STATUS } from "react-joyride";
import { notesPageSteps, defaultTourOptions } from "../utils/tourData";

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [openAdd, setOpenAdd] = useState(false);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  // State Sortir & Menu
  const [sortOrder, setSortOrder] = useState("newest");
  const [showSortMenu, setShowSortMenu] = useState(false);

  // State Delete Modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // --- 2. State Tour ---
  const [runTour, setRunTour] = useState(false);

  const navigate = useNavigate();
  const currentUser = auth.currentUser;

  // Ref untuk klik di luar menu sort
  const sortRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (sortRef.current && !sortRef.current.contains(event.target)) {
        setShowSortMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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

  /* ================= SEARCH & SORT LOGIC ================= */
  const filteredNotes = useMemo(() => {
    let result = notes;
    const qLower = q.trim().toLowerCase();

    if (qLower) {
      result = result.filter(
        (n) =>
          n.text?.toLowerCase().includes(qLower) ||
          n.category?.toLowerCase().includes(qLower)
      );
    }

    return result.sort((a, b) => {
      const catA = (a.category || "").toLowerCase();
      const catB = (b.category || "").toLowerCase();

      switch (sortOrder) {
        case "newest":
          return (b.createdAt || 0) - (a.createdAt || 0);
        case "oldest":
          return (a.createdAt || 0) - (b.createdAt || 0);
        case "category-a-z":
          return catA.localeCompare(catB);
        case "category-z-a":
          return catB.localeCompare(catA);
        default:
          return 0;
      }
    });
  }, [q, notes, sortOrder]);

  /* ================= LOGIKA TOUR DINAMIS (FIX BUG KOSONG) ================= */
  
  // 🔥 FIX UTAMA: Filter langkah tour
  // Jika tidak ada catatan, hapus step yang targetnya "#first-note-card"
  const dynamicSteps = useMemo(() => {
    if (filteredNotes.length === 0) {
      return notesPageSteps.filter(step => step.target !== "#first-note-card");
    }
    return notesPageSteps;
  }, [filteredNotes]);

  useEffect(() => {
    // Tunggu loading selesai
    if (!loading) {
      const hasSeen = localStorage.getItem("hasSeenNotesTour");
      if (!hasSeen) {
        setRunTour(false);
        const timer = setTimeout(() => {
          setRunTour(true);
        }, 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [loading]);

  const handleJoyrideCallback = (data) => {
    const { status } = data;
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status)) {
      setRunTour(false);
      localStorage.setItem("hasSeenNotesTour", "true");
    }
  };

  /* ================= DELETE NOTE ================= */
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteDoc(doc(db, "notes", deleteTarget.id));
      setNotes((prev) => prev.filter((n) => n.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (error) {
      console.error("Gagal menghapus:", error);
      alert("Gagal menghapus catatan.");
    } finally {
      setIsDeleting(false);
    }
  };

  const getSortLabel = () => {
    switch (sortOrder) {
      case "newest": return "Terbaru";
      case "oldest": return "Terlama";
      case "category-a-z": return "Kategori A-Z";
      case "category-z-a": return "Kategori Z-A";
      default: return "Urutkan";
    }
  };

  /* ================= RENDER ================= */
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:px-6 sm:py-8 animate-fade-in">
      
      {/* --- 3. KOMPONEN JOYRIDE --- */}
      <Joyride
        steps={dynamicSteps} // 🔥 Gunakan steps dinamis, bukan static import
        run={runTour}
        continuous={true}
        showSkipButton={true}
        showProgress={true}
        callback={handleJoyrideCallback}
        
        // Config Default
        {...defaultTourOptions}
      />

      {/* ================= HEADER & TOOLBAR ================= */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
        {/* JUDUL */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight flex items-center gap-3">
            <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
              <Icon name="book" className="w-6 h-6" />
            </div>
            Catatan Saya
          </h2>
          <p className="text-sm text-gray-500 mt-1 font-medium ml-1">
            Kelola {notes.length} catatan dan ide belajarmu.
          </p>
        </div>

        {/* TOOLBAR */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          
          {/* 1. SEARCH BAR */}
          <div id="notes-search" className="relative flex-1 group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Icon
                name="search"
                className="h-4 w-4 text-gray-400 group-focus-within:text-indigo-600 transition-colors"
              />
            </div>
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari..."
              className="
                block w-full pl-10 pr-3 py-2.5 rounded-xl
                bg-white/40 backdrop-blur-md border border-white/60
                text-sm text-gray-800 placeholder-gray-400 shadow-sm
                focus:outline-none focus:bg-white/80 focus:ring-2 focus:ring-indigo-300/50
                transition-all duration-300
              "
            />
          </div>

          {/* 2. CUSTOM SORT BUTTON (Menu Kategori) */}
          <div id="notes-sort" className="relative" ref={sortRef}>
            <button
              onClick={() => setShowSortMenu(!showSortMenu)}
              className={`
                h-10 px-3 flex items-center justify-center gap-2 rounded-xl border
                transition-all duration-200 shadow-sm
                ${
                  showSortMenu
                    ? "bg-indigo-100 text-indigo-600 border-indigo-200"
                    : "bg-white/40 border-white/60 text-gray-600 hover:bg-white/80"
                }
              `}
              title="Urutkan"
            >
              <Icon name="sort" className="w-5 h-5" />
              <span className="hidden sm:inline text-xs font-semibold">
                {getSortLabel()}
              </span>
            </button>

            {showSortMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white/90 backdrop-blur-xl border border-white/50 rounded-xl shadow-xl z-50 overflow-hidden animate-fade-in-up origin-top-right">
                <div className="p-1">
                  <p className="px-3 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Urutkan Berdasarkan
                  </p>
                  {[
                    { val: "newest", label: "Terbaru (Waktu)" },
                    { val: "oldest", label: "Terlama (Waktu)" },
                    { val: "category-a-z", label: "Kategori (A-Z)" },
                    { val: "category-z-a", label: "Kategori (Z-A)" },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      onClick={() => {
                        setSortOrder(opt.val);
                        setShowSortMenu(false);
                      }}
                      className={`
                        w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors
                        ${
                          sortOrder === opt.val
                            ? "bg-indigo-50 text-indigo-700"
                            : "text-gray-600 hover:bg-gray-100"
                        }
                      `}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 3. ADD BUTTON */}
          <button
            id="notes-add-btn"
            onClick={() => setOpenAdd(true)}
            className="
              h-10 px-3 sm:px-4 rounded-xl
              bg-indigo-600 hover:bg-indigo-700 text-white
              shadow-lg shadow-indigo-500/20 active:scale-95 transition-all
              flex items-center gap-2 border border-transparent
            "
          >
            <Icon name="plus" className="w-5 h-5" />
            <span className="hidden sm:inline text-sm font-medium">Baru</span>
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
          <div className="w-16 h-16 bg-white/60 rounded-full flex items-center justify-center shadow-inner mb-4 text-gray-400">
            <Icon name="document" className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800">
            {q ? "Tidak ditemukan" : "Belum ada catatan"}
          </h3>
          <p className="text-gray-500 text-sm mt-1 max-w-xs mx-auto">
            {q
              ? `Tidak ada hasil untuk "${q}"`
              : "Mulai tulis ide atau pelajaran barumu hari ini."}
          </p>
          {!q && (
            <button
              onClick={() => setOpenAdd(true)}
              className="mt-5 text-indigo-600 font-bold text-sm hover:underline flex items-center gap-1"
            >
              <Icon name="plus" className="w-3 h-3" /> Buat catatan pertama
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredNotes.map((n, index) => (
            <NoteCard
              key={n.id}
              // --- ID TARGET 4: Hanya kasih ID ke kartu pertama untuk Tour ---
              // Jika data ada, kartu ini akan disorot. Jika tidak ada, logic di atas akan skip step ini.
              id={index === 0 ? "first-note-card" : undefined}
              note={n}
              onClick={() => navigate(`/note/${n.id}`)}
              onDelete={() => setDeleteTarget(n)}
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

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-[2px] animate-fade-in">
          <div className="bg-white/90 backdrop-blur-xl rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-white/60 scale-100 transition-transform">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                <Icon name="trash" className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">
                Hapus Catatan?
              </h3>
            </div>
            <p className="text-sm text-gray-600 mb-2">
              Apakah Anda yakin ingin menghapus catatan ini secara permanen?
            </p>
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 mb-6">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
                Preview:
              </p>
              <p className="text-sm text-gray-800 italic line-clamp-2">
                "{deleteTarget.text}"
              </p>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="px-4 py-2.5 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="px-4 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-lg shadow-red-500/30 transition flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isDeleting ? (
                  <>
                    <Icon name="spinner" className="animate-spin w-4 h-4" />
                    Menghapus...
                  </>
                ) : (
                  "Ya, Hapus"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= SUB-COMPONENTS ================= */

function NoteCard({ note, onClick, onDelete, id }) {
  const dateStr = note.createdAt
    ? new Date(note.createdAt).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Baru saja";

  return (
    <article
      id={id} // <-- ID DIPASANG DI SINI
      onClick={onClick}
      className="
        group relative flex flex-col justify-between
        bg-white/60 backdrop-blur-xl border border-white/60
        rounded-2xl p-5
        shadow-sm hover:shadow-xl hover:shadow-indigo-500/10
        hover:-translate-y-1 hover:border-indigo-100
        transition-all duration-300 ease-out cursor-pointer
        h-full
      "
    >
      <div>
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white shadow-sm border border-gray-100 text-base text-indigo-600">
              {note.icon ? (
                note.icon
              ) : (
                <Icon name="document" className="w-4 h-4" />
              )}
            </span>
            <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-indigo-50 text-indigo-600 border border-indigo-100 uppercase tracking-wide">
              {note.category || "General"}
            </span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all duration-200 opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <Icon name="trash" className="w-4 h-4" />
          </button>
        </div>
        {/* JUDUL */}
        <h3 className="text-base font-bold text-gray-800 mb-2 line-clamp-1 group-hover:text-indigo-700 transition-colors">
          {note.title || note.text?.split("\n")[0].substring(0, 40) || "Catatan Tanpa Judul"}
        </h3>
        <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed">
          {note.text}
        </p>
      </div>
      <div className="mt-4 pt-3 border-t border-gray-100/50 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-medium">
          <Icon name="calendar" className="w-3 h-3" />
          {dateStr}
        </div>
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

function Icon({ name, className }) {
  const icons = {
    book: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
      />
    ),
    search: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    ),
    plus: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 4v16m8-8H4"
      />
    ),
    document: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    ),
    trash: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      />
    ),
    calendar: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    ),
    spinner: (
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      ></path>
    ),
    sort: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
      />
    ),
  };
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      {icons[name]}
    </svg>
  );
}