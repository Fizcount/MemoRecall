// src/App.jsx
import { useState, useEffect } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { useSwipeable } from "react-swipeable";
import { AnimatePresence, motion } from "framer-motion";

import { useAuth } from "./context/useAuth";

// Pages
import Home from "./pages/Home";
import NoteDetail from "./pages/NoteDetail";
import Features from "./pages/Features";
import Notes from "./pages/Notes";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Login from "./pages/login";
import About from "./pages/About";
import Help from "./pages/help";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [direction, setDirection] = useState(0);

  // Sembunyikan Navbar di halaman Login
  const hideNavbarRoutes = ["/login", "/onboarding"];
  const isHideNavbar = hideNavbarRoutes.includes(location.pathname);

  // Urutan Halaman untuk logika Swipe Gesture
  const pageOrder = ["/", "/notes", "/features", "/about"];

  // Konfigurasi Swipe (Geser Layar)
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
        setMenuOpen(true); // Buka sidebar jika di halaman pertama
      }
    },
    delta: 50,
    preventScrollOnSwipe: false,
    trackMouse: false,
  });

  return (
    <div
      {...handlers}
      // 👇 KEMBALI KE ORIGINAL LIGHT MODE (Tanpa dark:...)
      className="min-h-screen bg-gradient-to-br from-indigo-100 to-pink-100 flex flex-col overflow-hidden transition-colors duration-500"
    >
      {user && !isHideNavbar && (
        <Navbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      )}

      {/* Main Content */}
      <main className="flex-grow max-w-6xl mx-auto w-full relative">
        <AnimatePresence initial={false} custom={direction}>
          <Routes location={location} key={location.pathname}>
            {/* Public Route */}
            <Route path="/login" element={<Login />} />

            {/* === MAIN PAGES (Dengan Animasi Swipe) === */}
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
              path="/features"
              element={
                <PageTransition direction={direction}>
                  <Features />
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

            {/* === DETAIL / SUB PAGES (Tanpa Swipe Order) === */}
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
            <Route
              path="/help"
              element={
                <PageTransition direction={direction}>
                  <ProtectedRoute>
                    <Help />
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
/* 👇 LOGIC ANIMASI RESPONSIF (MOBILE vs DESKTOP) 👇 */
/* ========================================================== */

// 1. Hook Cek Ukuran Layar
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 640);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return isMobile;
}

// 2. Animasi Khusus HP (Slide Kiri/Kanan)
const mobileVariants = {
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

// 3. Animasi Khusus Desktop (Fade In/Out Sederhana)
const desktopVariants = {
  enter: {
    opacity: 0,
    x: 0,
    position: "absolute",
  },
  center: {
    zIndex: 1,
    opacity: 1,
    x: 0,
    position: "relative",
  },
  exit: {
    zIndex: 0,
    opacity: 0,
    x: 0,
    position: "absolute",
    top: 0,
  },
};

// 4. Wrapper Component untuk Animasi
function PageTransition({ children, direction }) {
  const isMobile = useIsMobile();

  return (
    <motion.div
      custom={direction}
      variants={isMobile ? mobileVariants : desktopVariants}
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
