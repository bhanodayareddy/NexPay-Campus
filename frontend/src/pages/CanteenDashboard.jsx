import React, { useEffect, useState } from "react";
import api from "../services/api";

function CanteenDashboard() {
  const DEVICE_CODE = "KIOSK_BAKERY_01";

  const [kioskInfo, setKioskInfo] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchKioskAndOrders();
  }, []);

  const fetchKioskAndOrders = async () => {
    try {
      setLoading(true);

      const kioskRes = await api.get(`/kiosks/device/${DEVICE_CODE}`);
      const kiosk = kioskRes.data.kiosk;
      setKioskInfo(kiosk);

      const orderRes = await api.get(
        `/orders/live?canteen_id=${kiosk.canteen_id}`
      );
      setOrders(orderRes.data.orders || []);
    } catch (error) {
      alert("Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, {
        order_status: status,
      });

      fetchKioskAndOrders();
    } catch (error) {
      alert(error.response?.data?.message || "Update failed");
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (kioskInfo?.canteen_id) {
        fetchKioskAndOrders();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [kioskInfo]);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontFamily: "Arial, sans-serif",
          background: "#f1f5f9",
        }}
      >
        <h2 style={{ color: "#1e40af" }}>Loading dashboard...</h2>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%)",
        padding: "24px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
        }}
      >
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
          <h1 style={{ margin: 0, fontSize: "34px" }}>Canteen Dashboard</h1>
          {kioskInfo && (
            <>
              <p style={{ margin: "10px 0 0 0", fontSize: "18px" }}>
                {kioskInfo.canteen_name}
              </p>
              <p style={{ margin: "6px 0 0 0", opacity: 0.92 }}>
                {kioskInfo.college_name} • {kioskInfo.kiosk_name}
              </p>
            </>
          )}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "18px",
            marginBottom: "24px",
          }}
        >
          <div style={statCard}>
            <p style={{ margin: 0, color: "#64748b" }}>Live Orders</p>
            <h2 style={{ margin: "10px 0 0 0", color: "#0f172a" }}>
              {orders.length}
            </h2>
          </div>

          <div style={statCard}>
            <p style={{ margin: 0, color: "#64748b" }}>Status</p>
            <h2 style={{ margin: "10px 0 0 0", color: "#0f172a" }}>Active</h2>
          </div>

          <div style={statCard}>
            <p style={{ margin: 0, color: "#64748b" }}>Auto Refresh</p>
            <h2 style={{ margin: "10px 0 0 0", color: "#0f172a" }}>5 sec</h2>
          </div>
        </div>

        <div
          style={{
            background: "#fff",
            borderRadius: "22px",
            padding: "24px",
            boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
          }}
        >
          <h2 style={{ marginTop: 0, marginBottom: "18px", color: "#111827" }}>
            Live Orders
          </h2>

          {orders.length === 0 ? (
            <div
              style={{
                padding: "40px",
                textAlign: "center",
                background: "#f8fafc",
                borderRadius: "16px",
                color: "#64748b",
              }}
            >
              No live orders right now
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "20px",
              }}
            >
              {orders.map((order) => (
                <div
                  key={order.id}
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: "20px",
                    padding: "20px",
                    background: "#ffffff",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "14px",
                    }}
                  >
                    <div>
                      <h2
                        style={{
                          margin: 0,
                          color: "#1d4ed8",
                          fontSize: "28px",
                        }}
                      >
                        Token #{order.token_number}
                      </h2>
                      <p style={{ margin: "6px 0 0 0", color: "#64748b" }}>
                        Status: {order.order_status}
                      </p>
                    </div>

                    <div
                      style={{
                        background:
                          order.order_status === "READY"
                            ? "#dcfce7"
                            : order.order_status === "PREPARING"
                            ? "#fef3c7"
                            : "#dbeafe",
                        color:
                          order.order_status === "READY"
                            ? "#166534"
                            : order.order_status === "PREPARING"
                            ? "#92400e"
                            : "#1d4ed8",
                        padding: "8px 14px",
                        borderRadius: "999px",
                        fontWeight: "700",
                        fontSize: "14px",
                      }}
                    >
                      {order.order_status}
                    </div>
                  </div>

                  <div
                    style={{
                      background: "#f8fafc",
                      borderRadius: "14px",
                      padding: "14px",
                      marginBottom: "14px",
                    }}
                  >
                    <p style={{ margin: "0 0 8px 0" }}>
                      <strong>Student:</strong> {order.student_name}
                    </p>
                    <p style={{ margin: "0 0 8px 0" }}>
                      <strong>Student ID:</strong> {order.student_unique_id}
                    </p>
                    <p style={{ margin: 0 }}>
                      <strong>Total:</strong> ₹{order.total_amount}
                    </p>
                  </div>

                  <div
                    style={{
                      background: "#f8fafc",
                      borderRadius: "14px",
                      padding: "14px",
                      marginBottom: "16px",
                    }}
                  >
                    <h4 style={{ marginTop: 0, marginBottom: "10px" }}>Items</h4>
                    <ul style={{ margin: 0, paddingLeft: "18px" }}>
                      {order.items?.map((item, i) => (
                        <li key={i} style={{ marginBottom: "6px" }}>
                          {item.item_name} x {item.quantity}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    <button
                      onClick={() => updateStatus(order.id, "PREPARING")}
                      style={prepareBtn}
                    >
                      Mark Preparing
                    </button>

                    <button
                      onClick={() => updateStatus(order.id, "READY")}
                      style={readyBtn}
                    >
                      Mark Ready
                    </button>

                    <button
                      onClick={() => updateStatus(order.id, "CANCELLED")}
                      style={cancelBtn}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const statCard = {
  background: "#fff",
  borderRadius: "18px",
  padding: "20px",
  boxShadow: "0 4px 14px rgba(0,0,0,0.06)",
};

const prepareBtn = {
  padding: "12px 16px",
  background: "#f59e0b",
  color: "#fff",
  border: "none",
  borderRadius: "12px",
  fontWeight: "700",
  cursor: "pointer",
};

const readyBtn = {
  padding: "12px 16px",
  background: "#16a34a",
  color: "#fff",
  border: "none",
  borderRadius: "12px",
  fontWeight: "700",
  cursor: "pointer",
};

const cancelBtn = {
  padding: "12px 16px",
  background: "#dc2626",
  color: "#fff",
  border: "none",
  borderRadius: "12px",
  fontWeight: "700",
  cursor: "pointer",
};

export default CanteenDashboard;