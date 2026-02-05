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
import Onboarding from "./pages/Onboarding"; // Pastikan file ini ada

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [direction, setDirection] = useState(0);

  // --- LOGIKA ONBOARDING ---
  // Cek saat aplikasi dimuat: Jika belum login & belum pernah lihat onboarding, lempar ke /onboarding
  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem("hasSeenOnboarding");

    // Hanya redirect jika user di halaman Login atau Root, dan belum lihat onboarding
    if (
      !user &&
      !hasSeenOnboarding &&
      (location.pathname === "/" || location.pathname === "/login")
    ) {
      navigate("/onboarding", { replace: true });
    }
  }, [user, navigate, location.pathname]);

  // Cek apakah user sedang di Landing Page
  const isLandingPage = location.pathname === "/login";

  // 1. LOGIKA NAVBAR: Sembunyikan Navbar Global di Landing Page & Onboarding
  const isHideNavbar = ["/login", "/onboarding"].includes(location.pathname);

  // 2. LOGIKA FOOTER: Footer Global tetap MUNCUL di login, cuma sembunyi di onboarding
  const isHideFooter = ["/onboarding"].includes(location.pathname);

  // Urutan Halaman untuk logika Swipe
  const pageOrder = ["/", "/notes", "/features", "/about"];

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      if (!user) return;
      const currentIndex = pageOrder.indexOf(location.pathname);
      if (currentIndex !== -1 && currentIndex < pageOrder.length - 1) {
        setDirection(1);
        navigate(pageOrder[currentIndex + 1]);
      }
    },
    onSwipedRight: () => {
      if (!user) return;
      const currentIndex = pageOrder.indexOf(location.pathname);
      if (currentIndex > 0) {
        setDirection(-1);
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
      className={`min-h-screen flex flex-col overflow-hidden transition-colors duration-500 ${
        isLandingPage
          ? "bg-white" // Background polos untuk landing page
          : "bg-gradient-to-br from-indigo-100 to-pink-100"
      }`}
    >
      {/* Navbar Global (Hidden di Login & Onboarding) */}
      {user && !isHideNavbar && (
        <Navbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      )}

      {/* Main Content */}
      <main
        className={`flex-grow relative ${
          // Onboarding & Login pakai w-full agar tidak ada gap kiri-kanan
          isHideNavbar ? "w-full" : "max-w-6xl mx-auto w-full"
        }`}
      >
        <AnimatePresence initial={false} custom={direction}>
          <Routes location={location} key={location.pathname}>
            {/* Public Routes */}
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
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
                  <About />
                </PageTransition>
              }
            />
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

      {/* Footer Global (Hidden di Onboarding) */}
      {!isHideFooter && <Footer />}
    </div>
  );
}

// ... (Bagian Logic Animasi di bawah tetap sama)
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 640);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  return isMobile;
}

const mobileVariants = {
  enter: (direction) => ({
    x: direction > 0 ? "100%" : "-100%",
    opacity: 0,
    position: "absolute",
  }),
  center: { zIndex: 1, x: 0, opacity: 1, position: "relative" },
  exit: (direction) => ({
    zIndex: 0,
    x: direction < 0 ? "100%" : "-100%",
    opacity: 0,
    position: "absolute",
    top: 0,
  }),
};

const desktopVariants = {
  enter: { opacity: 0, x: 0, position: "absolute" },
  center: { zIndex: 1, opacity: 1, x: 0, position: "relative" },
  exit: { zIndex: 0, opacity: 0, x: 0, position: "absolute", top: 0 },
};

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
