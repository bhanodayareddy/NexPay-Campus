import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import api from "../services/api";

export default function PassbookScreen({ route }) {
  const studentData = route.params?.studentData;
  const studentId =
    studentData?.student_unique_id || studentData?.parent_phone || "";

  const [data, setData] = useState([]);
  const [student, setStudent] = useState(studentData || null);
  const [loading, setLoading] = useState(true);

  const fetchPassbook = async () => {
    try {
      if (!studentId) return;

      setLoading(true);
      const res = await api.get(`/wallet/student/${studentId}`);
      setStudent(res.data.student || null);
      setData(res.data.ledger || []);
    } catch (error) {
      console.log("PASSBOOK ERROR:", error?.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPassbook();
  }, [studentId]);

  useFocusEffect(
    React.useCallback(() => {
      fetchPassbook();
    }, [studentId])
  );

  const renderItem = ({ item }) => {
    const isTopup = item.entry_type === "TOPUP";

    return (
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.type}>
              {isTopup ? "Wallet Topup" : "Purchase Payment"}
            </Text>
            <Text style={styles.note}>{item.note}</Text>
          </View>

          <Text
            style={[
              styles.amount,
              { color: isTopup ? "#16a34a" : "#dc2626" },
            ]}
          >
            {isTopup ? "+" : "-"}₹{item.amount}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.meta}>Before: ₹{item.balance_before}</Text>
          <Text style={styles.meta}>After: ₹{item.balance_after}</Text>
        </View>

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
        <Text style={{ marginTop: 10 }}>Loading passbook...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>Passbook</Text>
        <Text style={styles.heroTitle}>Wallet Statement</Text>
        <Text style={styles.heroSub}>
          {student?.full_name || "Student"} • Balance ₹
          {student?.current_balance || 0}
        </Text>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={styles.empty}>No transactions found</Text>}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc", padding: 16 },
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
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  type: {
    fontWeight: "800",
    fontSize: 15,
    color: "#0f172a",
  },
  note: {
    marginTop: 4,
    color: "#64748b",
    fontSize: 13,
    maxWidth: 220,
  },
  amount: {
    fontWeight: "800",
    fontSize: 18,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },
  meta: {
    color: "#334155",
    fontSize: 13,
  },
  date: {
    marginTop: 12,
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