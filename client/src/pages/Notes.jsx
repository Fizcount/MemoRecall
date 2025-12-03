// src/pages/Home.jsx
import { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { db } from "../services/firebaseConfig";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import AddNoteModal from "../components/AddNoteModal";

export default function Home() {
  const [notes, setNotes] = useState([]);
  const [openAdd, setOpenAdd] = useState(false);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);

  const notesCollection = collection(db, "notes");

  // Listen for open-add-note
  useEffect(() => {
    const openAddListener = () => setOpenAdd(true);
    window.addEventListener("open-add-note", openAddListener);
    return () => window.removeEventListener("open-add-note", openAddListener);
  }, []);

  // FETCH notes
  const fetchNotes = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(notesCollection);
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      data.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setNotes(data);
    } catch (err) {
      console.error("fetch error:", err);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // DELETE note
  const deleteNote = async (id) => {
    if (!confirm("Yakin hapus catatan ini?")) return;
    await deleteDoc(doc(db, "notes", id));
    fetchNotes();
  };

  // SEARCH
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
    <div>
      {/* PAGE HEADER */}
      <div className="flex items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-indigo-800">Home</h2>
          <p className="text-sm text-gray-500 mt-1">
            Ringkasan catatanmu — cepat cari, buka, dan pelajari lagi.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* DESKTOP SEARCH */}
          <div className="hidden sm:flex items-center bg-white border rounded-lg px-3 py-1 shadow-sm">
            <svg
              className="w-4 h-4 text-gray-400 mr-2"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M21 21l-4.35-4.35"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle
                cx="11"
                cy="11"
                r="6"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari catatan..."
              className="outline-none text-sm w-56"
            />
          </div>

          <button
            onClick={() => setOpenAdd(true)}
            className="
              px-4 py-2 bg-indigo-600 text-white rounded-lg shadow
              hover:bg-indigo-700 active:scale-95 transition relative overflow-hidden
            "
          >
            + Tambah
          </button>
        </div>
      </div>

      {/* SEARCH MOBILE */}
      <div className="sm:hidden mb-4">
        <div className="flex items-center bg-white border rounded-lg px-3 py-2 shadow-sm">
          <svg
            className="w-4 h-4 text-gray-400 mr-2"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" />
            <circle
              cx="11"
              cy="11"
              r="6"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari catatan..."
            className="outline-none text-sm w-full"
          />
        </div>
      </div>

      {/* LIST */}
      <div className="mt-4">
        {loading ? (
          <div className="text-center py-10 text-gray-500 animate-pulse">
            Memuat catatan...
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            Belum ada catatan. Tekan tombol "Tambah".
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredNotes.map((n, i) => (
              <article
                key={n.id}
                style={{
                  animation: `fadeSlideUp 0.5s ease ${(i * 0.07).toFixed(
                    2
                  )}s both`,
                }}
                className="
      relative bg-white/90 backdrop-blur-sm rounded-2xl p-5 shadow-md 
      border border-indigo-50 overflow-hidden transform-gpu
      transition-all duration-300
      hover:shadow-2xl hover:-translate-y-1
    "
                onMouseMove={(e) => {
                  const card = e.currentTarget;
                  const rect = card.getBoundingClientRect();

                  const x = e.clientX - rect.left;
                  const y = e.clientY - rect.top;

                  const centerX = rect.width / 2;
                  const centerY = rect.height / 2;

                  // 3D tilt angle
                  const rotateX = ((y - centerY) / 25).toFixed(2);
                  const rotateY = ((centerX - x) / 25).toFixed(2);

                  card.style.transform = `
          perspective(600px)
          rotateX(${rotateX}deg)
          rotateY(${rotateY}deg)
          scale(1.03)
      `;

                  // Parallax bubble
                  const bubble = card.querySelector(".bubble-parallax");
                  if (bubble) {
                    bubble.style.transform = `
          translate(${(x - centerX) * 0.03}px, ${(y - centerY) * 0.03}px)
          scale(1.2)
        `;
                  }
                }}
                onMouseLeave={(e) => {
                  const card = e.currentTarget;
                  card.style.transform = `
        perspective(600px)
        rotateX(0deg) rotateY(0deg)
        scale(1)
      `;

                  const bubble = card.querySelector(".bubble-parallax");
                  if (bubble)
                    bubble.style.transform = "translate(0,0) scale(1)";
                }}
              >
                {/* Parallax bubble */}
                <div className="bubble-parallax absolute -top-10 -left-10 w-28 h-28 bg-indigo-200 rounded-full opacity-30 blur-2xl pointer-events-none transition-transform duration-300"></div>

                <div className="absolute -bottom-14 -right-14 w-40 h-40 bg-pink-200 rounded-full opacity-25 blur-3xl pointer-events-none transition-transform duration-500"></div>

                {/* ICON & CATEGORY */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center text-xl">
                      {n.icon || "📝"}
                    </div>

                    <div>
                      <div className="text-sm font-medium text-indigo-600">
                        {n.category || "General"}
                      </div>
                      <div className="text-xs text-gray-400">
                        {n.createdAt
                          ? new Date(n.createdAt).toLocaleDateString()
                          : ""}
                      </div>
                    </div>
                  </div>
                </div>

                {/* TEXT */}
                <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
                  {n.text}
                </h3>

                <p className="text-sm text-gray-600 line-clamp-3 whitespace-pre-wrap">
                  {n.text}
                </p>

                {/* Buttons */}
                <div className="flex items-center gap-3 mt-4">
                  <Link
                    to={`/note/${n.id}`}
                    className="
          px-3 py-1.5 bg-indigo-600 text-white rounded-md text-sm 
          hover:bg-indigo-700 active:scale-95 ripple
        "
                  >
                    Buka
                  </Link>

                  <button
                    onClick={() => deleteNote(n.id)}
                    className="
          px-3 py-1.5 bg-red-50 text-red-600 rounded-md text-sm 
          hover:bg-red-100 active:scale-95 ripple
        "
                  >
                    Hapus
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* MODAL */}
      <AddNoteModal
        open={openAdd}
        onClose={() => {
          setOpenAdd(false);
          setTimeout(fetchNotes, 400);
        }}
        fetchNotes={fetchNotes}
      />

      {/* Animation Keyframes */}
      <style>
        {`
        @keyframes fadeSlideUp {
          0% {
            opacity: 0;
            transform: translateY(15px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .ripple {
          position: relative;
          overflow: hidden;
        }

        .ripple:active::after {
          content: "";
          position: absolute;
          inset: 0;
          background: rgba(255,255,255,0.3);
          border-radius: inherit;
          opacity: 0;
          animation: rippleEffect 0.5s ease;
        }

        @keyframes rippleEffect {
          0% { opacity: 1; }
          100% { opacity: 0; }
        }
        `}
      </style>
    </div>
  );
}
