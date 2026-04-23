import React, { useEffect, useState } from "react";
import api from "../services/api";

function KioskPage() {
  const DEVICE_CODE = "KIOSK_BAKERY_01";

  const [kioskInfo, setKioskInfo] = useState(null);
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [secretCode, setSecretCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [tokenPopup, setTokenPopup] = useState(null);

  useEffect(() => {
    fetchKioskAndMenu();
  }, []);

  const fetchKioskAndMenu = async () => {
    try {
      setLoading(true);

      const kioskRes = await api.get(`/kiosks/device/${DEVICE_CODE}`);
      const kiosk = kioskRes.data.kiosk;
      setKioskInfo(kiosk);

      const menuRes = await api.get(`/menu?canteen_id=${kiosk.canteen_id}`);
      setMenu(menuRes.data.items || []);
    } catch (error) {
      alert("Failed to load kiosk setup");
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item) => {
    const existing = cart.find((i) => i.id === item.id);

    if (existing) {
      setCart(
        cart.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      );
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const increaseQty = (id) => {
    setCart(
      cart.map((i) => (i.id === id ? { ...i, quantity: i.quantity + 1 } : i))
    );
  };

  const decreaseQty = (id) => {
    const updatedCart = cart
      .map((i) => (i.id === id ? { ...i, quantity: i.quantity - 1 } : i))
      .filter((i) => i.quantity > 0);

    setCart(updatedCart);
  };

  const total = cart.reduce(
    (sum, i) => sum + Number(i.price) * Number(i.quantity),
    0
  );

  const placeOrder = async () => {
    try {
      if (!kioskInfo?.canteen_id) {
        alert("Kiosk not configured properly");
        return;
      }

      if (cart.length === 0) {
        alert("Please add items to cart");
        return;
      }

      if (!studentId) {
        alert("Please enter Student ID or Parent Phone");
        return;
      }

      if (!secretCode) {
        alert("Please enter 6-digit Secret Code");
        return;
      }

      if (String(secretCode).length !== 6) {
        alert("Secret code must be 6 digits");
        return;
      }

      const items = cart.map((i) => ({
        menu_item_id: i.id,
        quantity: i.quantity,
      }));

      const res = await api.post("/orders/create", {
        student_unique_id: studentId,
        secret_code: secretCode,
        canteen_id: kioskInfo.canteen_id,
        items,
      });

      setTokenPopup({
        token: res.data.token_number,
        total: res.data.total_amount,
      });

      setTimeout(() => {
        setTokenPopup(null);
        setCart([]);
        setStudentId("");
        setSecretCode("");
      }, 4000);
    } catch (err) {
      alert(err.response?.data?.message || "Order failed");
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "40px", fontFamily: "Arial" }}>
        <h2>Loading kiosk...</h2>
      </div>
    );
  }

  return (
    <>
      {tokenPopup && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
            fontFamily: "Arial, sans-serif",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "28px",
              padding: "50px",
              width: "440px",
              textAlign: "center",
              boxShadow: "0 18px 50px rgba(0,0,0,0.28)",
            }}
          >
            <div
              style={{
                width: "90px",
                height: "90px",
                margin: "0 auto 18px auto",
                borderRadius: "50%",
                background: "#dcfce7",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: "42px",
              }}
            >
              ✅
            </div>

            <h1 style={{ margin: 0, fontSize: "38px", color: "#16a34a" }}>
              Order Confirmed
            </h1>

            <p style={{ margin: "14px 0 0 0", color: "#64748b", fontSize: "18px" }}>
              Please collect when your token is called
            </p>

            <div
              style={{
                marginTop: "26px",
                background: "#eff6ff",
                borderRadius: "24px",
                padding: "24px",
              }}
            >
              <p style={{ margin: 0, fontSize: "18px", color: "#1d4ed8" }}>
                Token Number
              </p>
              <h2
                style={{
                  margin: "10px 0 0 0",
                  fontSize: "72px",
                  color: "#0f172a",
                }}
              >
                #{tokenPopup.token}
              </h2>
            </div>

            <p
              style={{
                marginTop: "24px",
                marginBottom: 0,
                fontSize: "24px",
                fontWeight: "700",
                color: "#111827",
              }}
            >
              Total: ₹{tokenPopup.total}
            </p>
          </div>
        </div>
      )}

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
            maxWidth: "1450px",
            margin: "0 auto",
            background: "#ffffff",
            borderRadius: "28px",
            overflow: "hidden",
            boxShadow: "0 12px 36px rgba(0,0,0,0.08)",
          }}
        >
          <div
            style={{
              background: "linear-gradient(90deg, #1d4ed8, #2563eb)",
              padding: "24px 30px",
              color: "#ffffff",
            }}
          >
            <h1 style={{ margin: 0, fontSize: "34px" }}>NexPay Kiosk</h1>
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

          <div style={{ display: "flex", minHeight: "82vh" }}>
            <div style={{ flex: 2, padding: "28px" }}>
              <div style={{ marginBottom: "18px" }}>
                <h2 style={{ margin: 0, color: "#111827" }}>Menu</h2>
                <p style={{ marginTop: "8px", color: "#64748b" }}>
                  Tap items to add them to the cart
                </p>
              </div>

              {menu.length === 0 ? (
                <div
                  style={{
                    padding: "40px",
                    background: "#f8fafc",
                    borderRadius: "18px",
                    textAlign: "center",
                    color: "#64748b",
                  }}
                >
                  No menu items found
                </div>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "20px",
                  }}
                >
                  {menu.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        background: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "22px",
                        padding: "18px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                      }}
                    >
                      <div
                        style={{
                          height: "120px",
                          background: "linear-gradient(135deg, #dbeafe, #eff6ff)",
                          borderRadius: "16px",
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          fontSize: "42px",
                          marginBottom: "14px",
                        }}
                      >
                        🍽️
                      </div>

                      <h3
                        style={{
                          margin: "0 0 8px 0",
                          fontSize: "22px",
                          color: "#111827",
                        }}
                      >
                        {item.item_name}
                      </h3>

                      <p style={{ margin: "0 0 6px 0", color: "#64748b" }}>
                        {item.category}
                      </p>

                      <p
                        style={{
                          margin: "0 0 16px 0",
                          fontSize: "24px",
                          fontWeight: "700",
                          color: "#2563eb",
                        }}
                      >
                        ₹{item.price}
                      </p>

                      <button
                        onClick={() => addToCart(item)}
                        style={{
                          width: "100%",
                          padding: "12px",
                          background: "#2563eb",
                          color: "#fff",
                          border: "none",
                          borderRadius: "12px",
                          fontSize: "16px",
                          fontWeight: "700",
                          cursor: "pointer",
                        }}
                      >
                        Add to Cart
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div
              style={{
                flex: 1,
                background: "#f8fafc",
                borderLeft: "1px solid #e5e7eb",
                padding: "24px",
              }}
            >
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "22px",
                  padding: "22px",
                  boxShadow: "0 6px 16px rgba(0,0,0,0.05)",
                  marginBottom: "20px",
                }}
              >
                <h2 style={{ marginTop: 0, color: "#111827" }}>Cart</h2>

                {cart.length === 0 ? (
                  <p style={{ color: "#64748b" }}>No items selected</p>
                ) : (
                  cart.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        border: "1px solid #e5e7eb",
                        borderRadius: "14px",
                        padding: "12px",
                        marginBottom: "12px",
                        background: "#ffffff",
                      }}
                    >
                      <h4 style={{ margin: "0 0 8px 0" }}>{item.item_name}</h4>
                      <p style={{ margin: "0 0 8px 0", color: "#475569" }}>
                        ₹{item.price}
                      </p>
                      <p style={{ margin: "0 0 10px 0", color: "#475569" }}>
                        Quantity: {item.quantity}
                      </p>

                      <div style={{ display: "flex", gap: "10px" }}>
                        <button
                          onClick={() => increaseQty(item.id)}
                          style={{
                            padding: "8px 14px",
                            borderRadius: "10px",
                            border: "none",
                            background: "#2563eb",
                            color: "#fff",
                            cursor: "pointer",
                            fontWeight: "700",
                          }}
                        >
                          +
                        </button>
                        <button
                          onClick={() => decreaseQty(item.id)}
                          style={{
                            padding: "8px 14px",
                            borderRadius: "10px",
                            border: "none",
                            background: "#e11d48",
                            color: "#fff",
                            cursor: "pointer",
                            fontWeight: "700",
                          }}
                        >
                          -
                        </button>
                      </div>
                    </div>
                  ))
                )}

                <div
                  style={{
                    marginTop: "16px",
                    paddingTop: "16px",
                    borderTop: "1px solid #e5e7eb",
                  }}
                >
                  <h3 style={{ margin: 0, color: "#111827" }}>Total: ₹{total}</h3>
                </div>
              </div>

              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "22px",
                  padding: "22px",
                  boxShadow: "0 6px 16px rgba(0,0,0,0.05)",
                }}
              >
                <h2 style={{ marginTop: 0, color: "#111827" }}>Payment</h2>

                <input
                  type="text"
                  placeholder="Enter Student ID or Parent Phone"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  style={kioskInput}
                />

                <input
                  type="password"
                  placeholder="Enter 6-digit Secret Code"
                  value={secretCode}
                  onChange={(e) => setSecretCode(e.target.value)}
                  style={kioskInput}
                />

                <button onClick={placeOrder} style={kioskBtn}>
                  Place Order
                </button>

                <p style={{ marginTop: "12px", color: "#64748b", fontSize: "13px" }}>
                  Demo: 12345 or 9876543210 / 111111
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const kioskInput = {
  width: "100%",
  padding: "14px",
  marginBottom: "14px",
  borderRadius: "12px",
  border: "1px solid #cbd5e1",
  fontSize: "15px",
};

const kioskBtn = {
  width: "100%",
  padding: "16px",
  background: "#16a34a",
  color: "#fff",
  border: "none",
  borderRadius: "14px",
  fontSize: "18px",
  fontWeight: "700",
  cursor: "pointer",
};

export default KioskPage;