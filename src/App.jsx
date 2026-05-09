import { useMemo, useState } from "react";
import { BrowserRouter, Navigate, Routes, Route, useLocation } from "react-router-dom";
import { ToastProvider } from "./components/common/Toast";
import Layout from "./layout/Layout";
import Dashboard from "./pages/Dashboard";
import Attendance from "./pages/Attendance";
import Leave from "./pages/Leave";
import Holidays from "./pages/Holidays";
import Notes from "./pages/Notes";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Login from "./pages/Login";

const AUTH_STORAGE_KEY = "ems_auth_session";
const AUTH_SESSION_VERSION = "2026-05";

const readSession = () => {
  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : null;
    return parsed?.version === AUTH_SESSION_VERSION ? parsed : null;
  } catch {
    return null;
  }
};

function RequireSession({ isAuthenticated, children }) {
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}

function App() {
  const [session, setSession] = useState(readSession);

  const auth = useMemo(() => {
    const login = ({ identifier, password }) => {
      const id = identifier.trim().toLowerCase();
      const isValidUser = ["moxa123@gmail.com", "moxa", "dw-2024-042"].includes(id);

      if (!isValidUser || password !== "moxa@123") {
        return { ok: false, message: "Enter valid DIGIWAVE credentials to continue." };
      }

      const nextSession = {
        name: "Moxa Shah",
        email: "moxa123@gmail.com",
        role: "Frontend Developer",
        employeeId: "DW-2024-042",
        loginAt: new Date().toISOString(),
        version: AUTH_SESSION_VERSION,
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession));
      setSession(nextSession);
      return { ok: true };
    };

    const logout = () => {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      setSession(null);
    };

    return { user: session, isAuthenticated: Boolean(session), login, logout };
  }, [session]);

  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login auth={auth} />} />
          <Route
            element={
              <RequireSession isAuthenticated={auth.isAuthenticated}>
                <Layout user={auth.user} onLogout={auth.logout} />
              </RequireSession>
            }
          >
            <Route path="/" element={<Dashboard />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/leave" element={<Leave />} />
            <Route path="/holidays" element={<Holidays />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
