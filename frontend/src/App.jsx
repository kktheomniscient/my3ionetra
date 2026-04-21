import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import UserLogin from "./pages/UserLogin";
import AdminLogin from "./pages/AdminLogin";
import Signup from "./pages/Signup";
import TempleDashboard from "./pages/TempleDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import { AuthProvider, useAuth } from "./context/AuthContext";

// Protected Route Wrapper for security
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, getUserRole } = useAuth();
  if (!user) return <Navigate to="/login" />;
  const userRole = getUserRole();
  if (allowedRoles && !allowedRoles.includes(userRole))
    return <Navigate to="/" />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/user-login" element={<UserLogin />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/signup" element={<Signup />} />

          {/* Dashboard Destinations */}
          <Route
            path="/temple-dashboard"
            element={
              <ProtectedRoute allowedRoles={["user"]}>
                <TempleDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Catch-all for better UX */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;
