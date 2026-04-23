import React, { useState } from "react";
import api from "../services/api";

function ParentRegister({ onShowLogin }) {
  const [parentName, setParentName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [studentName, setStudentName] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [campusName, setCampusName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [secretCode, setSecretCode] = useState("");

  const handleRegister = async () => {
    try {
      if (
        !parentName ||
        !email ||
        !phone ||
        !password ||
        !studentName ||
        !collegeName ||
        !campusName ||
        !secretCode
      ) {
        alert("Fill all required fields");
        return;
      }

      if (secretCode.length !== 6) {
        alert("Secret code must be 6 digits");
        return;
      }

      const parentRes = await api.post("/parents/register", {
        full_name: parentName,
        email,
        phone,
        password,
      });

      const parentId = parentRes.data.parent.id;

      await api.post("/students", {
        full_name: studentName,
        student_unique_id: studentId || null,
        parent_phone: phone,
        secret_code: secretCode,
        parent_id: parentId,
        college_name: collegeName,
        campus_name: campusName,
      });

      alert("Registration completed successfully");
      onShowLogin();
    } catch (error) {
      alert(error.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div
      style={{
        maxWidth: "700px",
        margin: "20px auto",
        background: "#fff",
        borderRadius: "24px",
        padding: "28px",
        boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
      }}
    >
      <h2 style={{ marginTop: 0, color: "#1d4ed8" }}>Parent Registration</h2>

      <h3>Parent Details</h3>
      <input style={inputStyle} placeholder="Parent Full Name" value={parentName} onChange={(e) => setParentName(e.target.value)} />
      <input style={inputStyle} placeholder="Parent Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input style={inputStyle} placeholder="Parent Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <input style={inputStyle} type="password" placeholder="Parent Password" value={password} onChange={(e) => setPassword(e.target.value)} />

      <h3>Student Details</h3>
      <input style={inputStyle} placeholder="Student Full Name" value={studentName} onChange={(e) => setStudentName(e.target.value)} />
      <input style={inputStyle} placeholder="College Name" value={collegeName} onChange={(e) => setCollegeName(e.target.value)} />
      <input style={inputStyle} placeholder="Campus Name" value={campusName} onChange={(e) => setCampusName(e.target.value)} />
      <input style={inputStyle} placeholder="Student ID (optional)" value={studentId} onChange={(e) => setStudentId(e.target.value)} />
      <input style={inputStyle} placeholder="6-digit Secret Code" value={secretCode} onChange={(e) => setSecretCode(e.target.value)} />

      <button onClick={handleRegister} style={primaryBtn}>
        Register
      </button>

      <button onClick={onShowLogin} style={linkBtn}>
        Already registered? Login
      </button>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "14px",
  marginBottom: "12px",
  borderRadius: "12px",
  border: "1px solid #cbd5e1",
  fontSize: "15px",
};

const primaryBtn = {
  width: "100%",
  padding: "14px",
  borderRadius: "12px",
  border: "none",
  background: "#16a34a",
  color: "#fff",
  fontWeight: "700",
  fontSize: "16px",
  cursor: "pointer",
  marginTop: "8px",
};

const linkBtn = {
  marginTop: "12px",
  width: "100%",
  padding: "12px",
  borderRadius: "12px",
  border: "1px solid #cbd5e1",
  background: "#fff",
  color: "#2563eb",
  fontWeight: "700",
  cursor: "pointer",
};

export default ParentRegister;