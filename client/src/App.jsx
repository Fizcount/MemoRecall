// src/App.jsx
import { useState } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { useSwipeable } from "react-swipeable";
// ✅ Library animasi (standar pakai 'motion' saja)
import { AnimatePresence, motion} from "framer-motion";

import { useAuth } from "./context/useAuth";

// Pages
import Home from "./pages/Home";
import NoteDetail from "./pages/NoteDetail";
import Features from "./pages/Features";
import Notes from "./pages/Notes";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings"; // ✅ Sudah diimport
import Login from "./pages/login";
import About from "./pages/About";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [direction, setDirection] = useState(0);

  const hideNavbarRoutes = ["/login", "/onboarding"];
  const isHideNavbar = hideNavbarRoutes.includes(location.pathname);

  // Urutan Halaman untuk logika Swipe
  const pageOrder = ["/", "/notes", "/features", "/about"];

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      if (!user) return;
      const currentIndex = pageOrder.indexOf(location.pathname);
      if (currentIndex !== -1 && currentIndex < pageOrder.length - 1) {
        setDirection(1); // Maju
        navigate(pageOrder[currentIndex + 1]);
      }
    },
    onSwipedRight: () => {
      if (!user) return;
      const currentIndex = pageOrder.indexOf(location.pathname);
      if (currentIndex > 0) {
        setDirection(-1); // Mundur
        navigate(pageOrder[currentIndex - 1]);
      } else if (currentIndex === 0) {
        setMenuOpen(true);
      }
    },
    delta: 50,
    preventScrollOnSwipe: false,
    trackMouse: false,
  });

  return (
    <div
      {...handlers}
      className="min-h-screen bg-gradient-to-br from-indigo-100 to-pink-100 flex flex-col overflow-hidden"
    >
      {user && !isHideNavbar && (
        <Navbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      )}

      {/* Main Content */}
      <main className="flex-grow max-w-6xl mx-auto w-full relative">
        <AnimatePresence initial={false} custom={direction}>
          <Routes location={location} key={location.pathname}>
            {/* Halaman Login (Tanpa animasi slide page) */}
            <Route path="/login" element={<Login />} />

            {/* === MAIN PAGES === */}
            <Route
              path="/features"
              element={
                <PageTransition direction={direction}>
                  <Features />
                </PageTransition>
              }
            />

            <Route
              path="/"
              element={
                <PageTransition direction={direction}>
                  <ProtectedRoute>
                    <Home />
                  </ProtectedRoute>
                </PageTransition>
              }
            />
            <Route
              path="/notes"
              element={
                <PageTransition direction={direction}>
                  <ProtectedRoute>
                    <Notes />
                  </ProtectedRoute>
                </PageTransition>
              }
            />
            <Route
              path="/about"
              element={
                <PageTransition direction={direction}>
                  <ProtectedRoute>
                    <About />
                  </ProtectedRoute>
                </PageTransition>
              }
            />

            {/* === DETAIL / SUB PAGES === */}
            <Route
              path="/note/:id"
              element={
                <PageTransition direction={direction}>
                  <ProtectedRoute>
                    <NoteDetail />
                  </ProtectedRoute>
                </PageTransition>
              }
            />
            <Route
              path="/profile"
              element={
                <PageTransition direction={direction}>
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                </PageTransition>
              }
            />

            {/* ✅ INI YANG KETINGGALAN TADI: Route Settings */}
            <Route
              path="/settings"
              element={
                <PageTransition direction={direction}>
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                </PageTransition>
              }
            />
          </Routes>
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}

/* ========================================================== */
/* 👇 BAGIAN INI HELPER ANIMASI (JANGAN DIHAPUS) 👇 */
/* ========================================================== */

const variants = {
  enter: (direction) => ({
    x: direction > 0 ? "100%" : "-100%",
    opacity: 0,
    position: "absolute",
  }),
  center: {
    zIndex: 1,
    x: 0,
    opacity: 1,
    position: "relative",
  },
  exit: (direction) => ({
    zIndex: 0,
    x: direction < 0 ? "100%" : "-100%",
    opacity: 0,
    position: "absolute",
    top: 0,
  }),
};

// ✅ Helper Component menggunakan 'motion'
function PageTransition({ children, direction }) {
  return (
    <motion.div
      custom={direction}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{
        x: { type: "spring", stiffness: 300, damping: 30 },
        opacity: { duration: 0.2 },
      }}
      className="w-full h-full p-4 sm:p-6"
    >
      {children}
    </motion.div>
  );
}
