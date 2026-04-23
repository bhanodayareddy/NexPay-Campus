import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import api from "../services/api";

export default function OrdersScreen({ route }) {
  const studentData = route.params?.studentData;
  const studentId =
    studentData?.student_unique_id || studentData?.parent_phone || "";

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      if (!studentId) return;

      const res = await api.get(`/students/${studentId}/orders`);
      setOrders(res.data.orders || []);
    } catch (error) {
      console.log("ORDERS ERROR:", error?.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [studentId]);

  const getStatusStyle = (status) => {
    switch (status) {
      case "READY":
        return { backgroundColor: "#dcfce7", color: "#166534" };
      case "PREPARING":
        return { backgroundColor: "#fef3c7", color: "#92400e" };
      case "PLACED":
        return { backgroundColor: "#dbeafe", color: "#1d4ed8" };
      case "CANCELLED":
        return { backgroundColor: "#fee2e2", color: "#991b1b" };
      default:
        return { backgroundColor: "#e2e8f0", color: "#334155" };
    }
  };

  const renderItem = ({ item }) => {
    const statusStyle = getStatusStyle(item.order_status);

    return (
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <View style={styles.tokenBox}>
            <Text style={styles.tokenLabel}>TOKEN</Text>
            <Text style={styles.tokenValue}>#{item.token_number}</Text>
          </View>

          <View
            style={[
              styles.statusChip,
              { backgroundColor: statusStyle.backgroundColor },
            ]}
          >
            <Text style={[styles.statusText, { color: statusStyle.color }]}>
              {item.order_status}
            </Text>
          </View>
        </View>

        <Text style={styles.canteen}>Canteen: {item.canteen_name}</Text>

        <View style={styles.totalBox}>
          <Text style={styles.totalLabel}>Order Total</Text>
          <Text style={styles.totalValue}>₹{item.total_amount}</Text>
        </View>

        <Text style={styles.sectionTitle}>Items</Text>
        {item.items?.map((orderItem, index) => (
          <View key={index} style={styles.itemRow}>
            <Text style={styles.itemName}>
              {orderItem.item_name} x {orderItem.quantity}
            </Text>
            <Text style={styles.itemPrice}>₹{orderItem.total_price}</Text>
          </View>
        ))}

        <Text style={styles.date}>
          {new Date(item.created_at).toLocaleString()}
        </Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 10 }}>Loading purchase history...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>Orders</Text>
        <Text style={styles.heroTitle}>Purchase History</Text>
        <Text style={styles.heroSub}>
          Track all food orders with token, items and status
        </Text>
      </View>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={styles.empty}>No orders found</Text>}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    padding: 16,
  },
  hero: {
    backgroundColor: "#0f172a",
    borderRadius: 22,
    padding: 22,
    marginBottom: 18,
  },
  heroLabel: {
    color: "#93c5fd",
    fontSize: 14,
    marginBottom: 6,
  },
  heroTitle: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "800",
  },
  heroSub: {
    color: "#cbd5e1",
    marginTop: 8,
    fontSize: 14,
  },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tokenBox: {
    backgroundColor: "#eff6ff",
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  tokenLabel: {
    color: "#1d4ed8",
    fontSize: 11,
    fontWeight: "700",
  },
  tokenValue: {
    color: "#0f172a",
    fontSize: 22,
    fontWeight: "800",
    marginTop: 2,
  },
  statusChip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  statusText: {
    fontWeight: "700",
    fontSize: 12,
  },
  canteen: {
    marginTop: 14,
    color: "#334155",
    fontSize: 14,
    fontWeight: "600",
  },
  totalBox: {
    marginTop: 14,
    backgroundColor: "#f8fafc",
    borderRadius: 14,
    padding: 14,
  },
  totalLabel: {
    color: "#64748b",
    fontSize: 13,
  },
  totalValue: {
    color: "#16a34a",
    fontSize: 24,
    fontWeight: "800",
    marginTop: 4,
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 10,
    color: "#0f172a",
    fontSize: 15,
    fontWeight: "800",
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  itemName: {
    color: "#334155",
    fontSize: 14,
    flex: 1,
    marginRight: 8,
  },
  itemPrice: {
    color: "#0f172a",
    fontWeight: "700",
  },
  date: {
    marginTop: 14,
    color: "#64748b",
    fontSize: 12,
  },
  empty: {
    textAlign: "center",
    color: "#64748b",
    marginTop: 30,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});