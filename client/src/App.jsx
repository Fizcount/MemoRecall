// src/App.jsx
import { useState, useEffect } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { useSwipeable } from "react-swipeable";
import { AnimatePresence } from "framer-motion";
import { motion } from "framer-motion";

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
import Onboarding from "./pages/Onboarding";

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
  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem("hasSeenOnboarding");

    if (
      user &&
      !hasSeenOnboarding &&
      (location.pathname === "/" || location.pathname === "/login")
    ) {
      navigate("/onboarding", { replace: true });
    }
  }, [user, navigate, location.pathname]);

  const isLandingPage = location.pathname === "/login";
  const isHideNavbar = ["/login", "/onboarding"].includes(location.pathname);
  const isHideFooter = ["/onboarding"].includes(location.pathname);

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
          ? "bg-white"
          : "bg-gradient-to-br from-indigo-100 to-pink-100"
      }`}
    >
      {user && !isHideNavbar && (
        <Navbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      )}

      <main
        className={`flex-grow relative ${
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
            {/* Fitur & Tentang sekarang dilindungi ProtectedRoute */}
            <Route
              path="/features"
              element={
                <PageTransition direction={direction}>
                  <ProtectedRoute>
                    <Features />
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

      {!isHideFooter && <Footer />}
    </div>
  );
}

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
  const MotionDiv = motion.div;

  return (
    <MotionDiv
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
    </MotionDiv>
  );
}

