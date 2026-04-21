import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  Globe,
  HelpCircle,
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await login(email, password);

      if (res.success) {
        const role =
          res.user.user_metadata?.role ||
          (email.includes("admin") ? "admin" : "user");
        if (role === "admin") {
          navigate("/admin-dashboard");
        } else {
          alert("Access denied. This portal is for administrators only.");
        }
      } else {
        alert(res.message);
      }
    } catch (err) {
      console.error(err);
      alert("Network disruption. Admin Hub offline.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card"
        style={loginCardStyle}
      >
        <div style={headerStyle}>
          <div style={logoWrapper}>
            <ShieldCheck size={36} color="#FF4D00" />
          </div>
          <h2
            style={{
              fontSize: "2rem",
              margin: "20px 0 8px",
              color: "#1A120B",
              fontWeight: "800",
            }}
          >
            Admin <span style={{ color: "#FF4D00" }}>Portal</span>
          </h2>
          <p
            style={{ color: "#718096", fontSize: "0.95rem", fontWeight: "500" }}
          >
            Authorized entry for system administrators
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          style={{ display: "flex", flexDirection: "column", gap: "24px" }}
        >
          <div style={inputGroup}>
            <Mail size={18} style={iconStyle} />
            <input
              type="email"
              placeholder="Admin Email"
              required
              style={inputStyle}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div style={inputGroup}>
            <Lock size={18} style={iconStyle} />
            <input
              type="password"
              placeholder="Access Cipher"
              required
              style={inputStyle}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="glow-btn"
            style={submitBtn}
          >
            {loading ? "Authenticating..." : "Enter Admin Hub"}
            <ArrowRight size={20} />
          </button>
        </form>

        <div style={demoHint}>
          <HelpCircle size={14} /> Use admin@gmail.com / admin12 for demo
        </div>

        <div style={footerStyle}>
          Not an admin?{" "}
          <Link
            to="/login"
            style={{
              color: "#FF4D00",
              fontWeight: "900",
              textDecoration: "none",
            }}
          >
            User Portal
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

// Styles (same as before)
const containerStyle = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "#FCF8F2",
  padding: "24px",
};
const loginCardStyle = {
  width: "100%",
  maxWidth: "480px",
  padding: "56px 48px",
  background: "#ffffff",
  border: "2px solid rgba(255,77,0,0.1)",
  boxShadow: "0 20px 40px rgba(0,0,0,0.05)",
};
const headerStyle = { textAlign: "center", marginBottom: "32px" };
const logoWrapper = {
  width: "72px",
  height: "72px",
  background: "#FFF8E1",
  borderRadius: "22px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  margin: "0 auto",
  boxShadow: "0 8px 20px rgba(255, 77, 0, 0.1)",
};

const inputGroup = { position: "relative" };
const iconStyle = {
  position: "absolute",
  left: "18px",
  top: "50%",
  transform: "translateY(-50%)",
  color: "#CBD5E0",
};
const inputStyle = {
  width: "100%",
  padding: "18px 20px 18px 52px",
  borderRadius: "16px",
  border: "2px solid #EDF2F7",
  background: "#FFFFFF",
  fontSize: "1rem",
  color: "#1A120B",
  outline: "none",
};
const submitBtn = {
  width: "100%",
  padding: "18px",
  background: "linear-gradient(135deg, #FF4D00, #FF9400)",
  border: "none",
  borderRadius: "16px",
  color: "white",
  fontWeight: "900",
  fontSize: "1rem",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "12px",
};
const demoHint = {
  marginTop: "24px",
  background: "#FFF8E1",
  padding: "12px",
  borderRadius: "12px",
  color: "#B7791F",
  fontSize: "0.8rem",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
  fontWeight: "700",
};
const footerStyle = {
  marginTop: "40px",
  textAlign: "center",
  fontSize: "0.95rem",
  color: "#718096",
};

export default AdminLogin;
