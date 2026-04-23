import React, { useState } from "react";
import KioskPage from "./pages/KioskPage";
import CanteenDashboard from "./pages/CanteenDashboard";
import ParentPage from "./pages/ParentPage";
import ParentLogin from "./pages/ParentLogin";
import ParentRegister from "./pages/ParentRegister";

function App() {
  const [page, setPage] = useState("kiosk");
  const [parentMode, setParentMode] = useState("login");
  const [parentLoggedIn, setParentLoggedIn] = useState(
    !!localStorage.getItem("parentToken")
  );

  const handleLogout = () => {
    localStorage.removeItem("parentToken");
    localStorage.removeItem("parent");
    setParentLoggedIn(false);
    setParentMode("login");
    setPage("parent");
  };

  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        background: "#f8fafc",
        minHeight: "100vh",
      }}
    >
      <div
        style={{
          background: "linear-gradient(90deg, #1d4ed8, #2563eb)",
          padding: "16px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: "#fff",
          boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "12px",
              background: "#ffffff",
              color: "#1d4ed8",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontWeight: "800",
              fontSize: "18px",
            }}
          >
            NP
          </div>

          <div>
            <h2 style={{ margin: 0 }}>NexPay</h2>
            <p style={{ margin: 0, fontSize: "13px", opacity: 0.9 }}>
              Smart Campus Payment System
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <button onClick={() => setPage("kiosk")} style={navBtn(page === "kiosk")}>
            Kiosk
          </button>

          <button
            onClick={() => setPage("dashboard")}
            style={navBtn(page === "dashboard")}
          >
            Canteen
          </button>

          <button onClick={() => setPage("parent")} style={navBtn(page === "parent")}>
            Parent
          </button>

          {page === "parent" && parentLoggedIn && (
            <button onClick={handleLogout} style={logoutBtn}>
              Logout
            </button>
          )}
        </div>
      </div>

      <div
        style={{
          maxWidth: "1400px",
          margin: "18px auto 0 auto",
          background: "#ffffff",
          borderRadius: "18px",
          padding: "16px 20px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "16px",
        }}
      >
        <div
          style={{
            background: "#eff6ff",
            padding: "14px",
            borderRadius: "14px",
          }}
        >
          <h3 style={{ margin: "0 0 8px 0", color: "#1d4ed8" }}>1. Parent</h3>
          <p style={{ margin: 0, color: "#334155" }}>
            Register, login, add money and check history
          </p>
        </div>

        <div
          style={{
            background: "#f0fdf4",
            padding: "14px",
            borderRadius: "14px",
          }}
        >
          <h3 style={{ margin: "0 0 8px 0", color: "#16a34a" }}>2. Kiosk</h3>
          <p style={{ margin: 0, color: "#334155" }}>
            Student orders with Student ID or Parent Phone + 6-digit code
          </p>
        </div>

        <div
          style={{
            background: "#fefce8",
            padding: "14px",
            borderRadius: "14px",
          }}
        >
          <h3 style={{ margin: "0 0 8px 0", color: "#ca8a04" }}>3. Canteen</h3>
          <p style={{ margin: 0, color: "#334155" }}>
            Staff sees live orders and marks them ready
          </p>
        </div>
      </div>

      <div style={{ marginTop: "18px" }}>
        {page === "kiosk" && <KioskPage />}
        {page === "dashboard" && <CanteenDashboard />}

        {page === "parent" &&
          (!parentLoggedIn ? (
            parentMode === "login" ? (
              <ParentLogin
                onLogin={() => setParentLoggedIn(true)}
                onShowRegister={() => setParentMode("register")}
              />
            ) : (
              <ParentRegister onShowLogin={() => setParentMode("login")} />
            )
          ) : (
            <ParentPage />
          ))}
      </div>
    </div>
  );
}

const navBtn = (active) => ({
  padding: "10px 16px",
  borderRadius: "10px",
  border: "none",
  background: active ? "#ffffff" : "rgba(255,255,255,0.18)",
  color: active ? "#1d4ed8" : "#ffffff",
  fontWeight: "700",
  cursor: "pointer",
});

const logoutBtn = {
  padding: "10px 16px",
  borderRadius: "10px",
  border: "none",
  background: "#dc2626",
  color: "#ffffff",
  fontWeight: "700",
  cursor: "pointer",
};

export default App;