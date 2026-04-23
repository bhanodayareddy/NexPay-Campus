import React, { useState } from "react";
import api from "../services/api";

function ParentLogin({ onLogin, onShowRegister }) {
  const [email, setEmail] = useState("parent@gmail.com");
  const [password, setPassword] = useState("1234");

  const handleLogin = async () => {
    try {
      const res = await api.post("/parents/login", {
        email,
        password,
      });

      localStorage.setItem("parentToken", res.data.token);
      localStorage.setItem("parent", JSON.stringify(res.data.parent));

      alert("Login successful");
      onLogin();
    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div
      style={{
        minHeight: "80vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: "420px",
          background: "#ffffff",
          borderRadius: "24px",
          padding: "32px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "12px",
              background: "#2563eb",
              color: "#fff",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontWeight: "800",
            }}
          >
            NP
          </div>
          <div>
            <h2 style={{ margin: 0 }}>Parent Login</h2>
            <p style={{ margin: 0, color: "#64748b" }}>
              Access wallet and purchase history
            </p>
          </div>
        </div>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />

        <button onClick={handleLogin} style={primaryBtn}>
          Login
        </button>

        <button onClick={onShowRegister} style={linkBtn}>
          New parent? Register here
        </button>

        <div
          style={{
            marginTop: "16px",
            background: "#f8fafc",
            padding: "14px",
            borderRadius: "12px",
            fontSize: "14px",
            color: "#475569",
          }}
        >
          <strong>Demo Login:</strong>
          <br />
          Email: parent@gmail.com
          <br />
          Password: 1234
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "14px",
  marginBottom: "14px",
  borderRadius: "12px",
  border: "1px solid #cbd5e1",
  fontSize: "15px",
};

const primaryBtn = {
  width: "100%",
  padding: "14px",
  borderRadius: "12px",
  border: "none",
  background: "#2563eb",
  color: "#fff",
  fontWeight: "700",
  fontSize: "16px",
  cursor: "pointer",
};

const linkBtn = {
  marginTop: "14px",
  width: "100%",
  padding: "12px",
  borderRadius: "12px",
  border: "1px solid #cbd5e1",
  background: "#fff",
  color: "#2563eb",
  fontWeight: "700",
  cursor: "pointer",
};

export default ParentLogin;