import React, { useState } from "react";
import api from "../services/api";

function ParentPage() {
  const [studentId, setStudentId] = useState("12345");
  const [amount, setAmount] = useState("");
  const [newSecretCode, setNewSecretCode] = useState("");
  const [studentData, setStudentData] = useState(null);
  const [ledger, setLedger] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchStudentWallet = async () => {
    try {
      if (!studentId) {
        alert("Enter student ID or parent phone");
        return;
      }

      setLoading(true);

      const walletRes = await api.get(`/wallet/student/${studentId}`);
      setStudentData(walletRes.data.student);
      setLedger(walletRes.data.ledger || []);

      const orderRes = await api.get(`/students/${studentId}/orders`);
      setOrders(orderRes.data.orders || []);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to fetch student data");
      setStudentData(null);
      setLedger([]);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const topUpWallet = async () => {
    try {
      if (!studentId) {
        alert("Enter student ID or parent phone");
        return;
      }

      if (!amount) {
        alert("Enter amount");
        return;
      }

      await api.post("/wallet/topup-by-student-id", {
        student_unique_id: studentId,
        amount: Number(amount),
      });

      alert("Money added successfully");
      setAmount("");
      fetchStudentWallet();
    } catch (error) {
      alert(error.response?.data?.message || "Top-up failed");
    }
  };

  const changeSecretCode = async () => {
    try {
      if (!studentId) {
        alert("Enter student ID or parent phone");
        return;
      }

      if (!newSecretCode) {
        alert("Enter new secret code");
        return;
      }

      if (newSecretCode.length !== 6) {
        alert("Secret code must be 6 digits");
        return;
      }

      await api.patch(`/students/${studentId}/secret-code`, {
        new_secret_code: newSecretCode,
      });

      alert("Secret code updated successfully");
      setNewSecretCode("");
    } catch (error) {
      alert(error.response?.data?.message || "Secret code update failed");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%)",
        padding: "24px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: "1250px", margin: "0 auto" }}>
        <div
          style={{
            background: "linear-gradient(90deg, #1d4ed8, #2563eb)",
            borderRadius: "22px",
            padding: "24px 28px",
            color: "#fff",
            boxShadow: "0 8px 24px rgba(37,99,235,0.25)",
            marginBottom: "24px",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "34px" }}>Parent Panel</h1>
          <p style={{ margin: "10px 0 0 0", fontSize: "18px" }}>
            Manage your child's wallet and purchases
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "20px",
            marginBottom: "24px",
          }}
        >
          <div style={cardStyle}>
            <h2 style={{ marginTop: 0 }}>Find Student</h2>
            <input
              style={inputStyle}
              placeholder="Student ID or Parent Phone"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
            />
            <button onClick={fetchStudentWallet} style={blueBtn}>
              Fetch Details
            </button>
          </div>

          <div style={cardStyle}>
            <h2 style={{ marginTop: 0 }}>Add Money</h2>
            <input
              style={inputStyle}
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <button onClick={topUpWallet} style={greenBtn}>
              Add Money
            </button>
          </div>

          <div style={cardStyle}>
            <h2 style={{ marginTop: 0 }}>Change Secret Code</h2>
            <input
              style={inputStyle}
              placeholder="New 6-digit code"
              value={newSecretCode}
              onChange={(e) => setNewSecretCode(e.target.value)}
            />
            <button onClick={changeSecretCode} style={orangeBtn}>
              Update Code
            </button>
          </div>
        </div>

        {studentData && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "20px",
              marginBottom: "24px",
            }}
          >
            <div style={cardStyle}>
              <p style={{ margin: 0, color: "#64748b" }}>Student Name</p>
              <h2 style={{ margin: "10px 0 0 0" }}>{studentData.full_name}</h2>
            </div>

            <div style={cardStyle}>
              <p style={{ margin: 0, color: "#64748b" }}>Student ID</p>
              <h2 style={{ margin: "10px 0 0 0" }}>
                {studentData.student_unique_id || "Not set"}
              </h2>
            </div>

            <div style={cardStyle}>
              <p style={{ margin: 0, color: "#64748b" }}>Current Balance</p>
              <h2 style={{ margin: "10px 0 0 0", color: "#2563eb" }}>
                ₹{studentData.current_balance}
              </h2>
            </div>
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.2fr 1fr",
            gap: "20px",
          }}
        >
          <div style={cardStyle}>
            <h2 style={{ marginTop: 0 }}>Purchase History</h2>

            {loading ? (
              <p>Loading...</p>
            ) : orders.length === 0 ? (
              <p>No purchase history found</p>
            ) : (
              <div style={{ display: "grid", gap: "14px" }}>
                {orders.map((order) => (
                  <div key={order.id} style={innerCardStyle}>
                    <p><strong>Token:</strong> #{order.token_number}</p>
                    <p><strong>Canteen:</strong> {order.canteen_name}</p>
                    <p><strong>Total:</strong> ₹{order.total_amount}</p>
                    <p><strong>Status:</strong> {order.order_status}</p>

                    <h4 style={{ marginBottom: "8px" }}>Items</h4>
                    <ul style={{ marginTop: 0, paddingLeft: "18px" }}>
                      {order.items?.map((item, index) => (
                        <li key={index}>
                          {item.item_name} x {item.quantity} (₹{item.total_price})
                        </li>
                      ))}
                    </ul>

                    <p style={{ margin: 0, color: "#64748b" }}>
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={cardStyle}>
            <h2 style={{ marginTop: 0 }}>Passbook</h2>

            {loading ? (
              <p>Loading...</p>
            ) : ledger.length === 0 ? (
              <p>No transactions found</p>
            ) : (
              <div style={{ display: "grid", gap: "14px" }}>
                {ledger.map((entry) => (
                  <div key={entry.id} style={innerCardStyle}>
                    <p><strong>Type:</strong> {entry.entry_type}</p>
                    <p><strong>Amount:</strong> ₹{entry.amount}</p>
                    <p><strong>Before:</strong> ₹{entry.balance_before}</p>
                    <p><strong>After:</strong> ₹{entry.balance_after}</p>
                    <p><strong>Note:</strong> {entry.note}</p>
                    <p style={{ margin: 0, color: "#64748b" }}>
                      {new Date(entry.created_at).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const cardStyle = {
  background: "#fff",
  borderRadius: "20px",
  padding: "22px",
  boxShadow: "0 6px 18px rgba(0,0,0,0.06)",
};

const innerCardStyle = {
  border: "1px solid #e5e7eb",
  borderRadius: "14px",
  padding: "16px",
  background: "#f8fafc",
};

const inputStyle = {
  width: "100%",
  padding: "14px",
  marginBottom: "14px",
  borderRadius: "12px",
  border: "1px solid #cbd5e1",
  fontSize: "15px",
};

const blueBtn = {
  width: "100%",
  padding: "14px",
  background: "#2563eb",
  color: "#fff",
  border: "none",
  borderRadius: "12px",
  fontSize: "16px",
  fontWeight: "700",
  cursor: "pointer",
};

const greenBtn = {
  width: "100%",
  padding: "14px",
  background: "#16a34a",
  color: "#fff",
  border: "none",
  borderRadius: "12px",
  fontSize: "16px",
  fontWeight: "700",
  cursor: "pointer",
};

const orangeBtn = {
  width: "100%",
  padding: "14px",
  background: "#f59e0b",
  color: "#fff",
  border: "none",
  borderRadius: "12px",
  fontSize: "16px",
  fontWeight: "700",
  cursor: "pointer",
};

export default ParentPage;