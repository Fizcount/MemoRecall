// src/router.jsx
import { createBrowserRouter } from "react-router-dom";

import Home from "./pages/Home";
import Notes from "./pages/Notes";
import NoteDetail from "./pages/NoteDetail";
import Login from "./pages/login";
import ProtectedRoute from "./components/ProtectedRoute";

const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Home />
      </ProtectedRoute>
    ),
  },
  {
    path: "/notes",
    element: (
      <ProtectedRoute>
        <Notes />
      </ProtectedRoute>
    ),
  },
  {
    path: "/note/:id",
    element: (
      <ProtectedRoute>
        <NoteDetail />
      </ProtectedRoute>
    ),
  },
]);

export default router;
