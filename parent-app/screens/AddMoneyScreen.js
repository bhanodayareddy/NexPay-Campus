import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import api from "../services/api";

export default function AddMoneyScreen({ route, navigation }) {
  const studentData = route.params?.studentData;
  const [studentId] = useState(
    studentData?.student_unique_id || studentData?.parent_phone || ""
  );
  const [amount, setAmount] = useState("");
  const [balance, setBalance] = useState(studentData?.current_balance || 0);
  const [loading, setLoading] = useState(false);

  const quickAmounts = [100, 200, 500, 1000];

  const fetchBalance = async () => {
    try {
      if (!studentId) return;
      const res = await api.get(`/wallet/student/${studentId}`);
      setBalance(res.data.student?.current_balance || 0);
    } catch (err) {
      console.log("Balance error:", err?.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchBalance();
  }, [studentId]);

  const handleAddMoney = async () => {
    try {
      if (!amount) {
        Alert.alert("Error", "Enter amount");
        return;
      }

      if (Number(amount) <= 0) {
        Alert.alert("Error", "Amount must be greater than 0");
        return;
      }

      setLoading(true);

      const res = await api.post("/wallet/topup-by-student-id", {
        student_unique_id: studentId,
        amount: Number(amount),
      });

      const newBalance = res.data.balance_after;
      setBalance(newBalance);

      Alert.alert(
        "Success",
        `₹${amount} added successfully\nNew Balance: ₹${newBalance}`,
        [
          {
            text: "OK",
            onPress: () => {
              navigation.navigate("Dashboard", {
                parent: route.params?.parent,
                refreshKey: Date.now(),
              });
            },
          },
        ]
      );

      setAmount("");
    } catch (error) {
      Alert.alert(
        "Error",
        error?.response?.data?.message || "Top-up failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Current Balance</Text>
        <Text style={styles.balanceValue}>₹{balance}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Linked Student</Text>
        <TextInput
          style={[styles.input, { backgroundColor: "#eef2ff" }]}
          value={studentId}
          editable={false}
        />

        <Text style={styles.label}>Enter Amount</Text>
        <TextInput
          style={styles.input}
          placeholder="₹ Enter amount"
          placeholderTextColor="#94a3b8"
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />

        <Text style={styles.quickTitle}>Quick Select</Text>
        <View style={styles.quickRow}>
          {quickAmounts.map((item) => (
            <TouchableOpacity
              key={item}
              style={styles.quickBtn}
              onPress={() => setAmount(String(item))}
            >
              <Text style={styles.quickBtnText}>₹{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleAddMoney}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Add Money</Text>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.note}>
        Secure wallet top-up for student canteen usage
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  content: { padding: 18 },
  balanceCard: {
    backgroundColor: "#2563eb",
    borderRadius: 22,
    padding: 24,
    marginBottom: 18,
  },
  balanceLabel: {
    color: "#dbeafe",
    fontSize: 14,
  },
  balanceValue: {
    color: "#fff",
    fontSize: 36,
    fontWeight: "800",
    marginTop: 8,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  label: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 10,
    color: "#334155",
  },
  input: {
    backgroundColor: "#f8fafc",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 14,
    fontSize: 16,
  },
  quickTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 10,
    color: "#334155",
  },
  quickRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 18,
  },
  quickBtn: {
    backgroundColor: "#eff6ff",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  quickBtnText: {
    color: "#1d4ed8",
    fontWeight: "700",
  },
  button: {
    backgroundColor: "#16a34a",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 16,
  },
  note: {
    marginTop: 14,
    textAlign: "center",
    color: "#64748b",
    fontSize: 13,
  },
});