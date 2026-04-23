import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../services/api";

export default function DashboardScreen({ route, navigation }) {
  const parent = route.params?.parent;
  const refreshKey = route.params?.refreshKey;
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem("parentData");
      await AsyncStorage.removeItem("parentToken");

      navigation.reset({
        index: 0,
        routes: [{ name: "Login" }],
      });
    } catch (error) {
      console.log("LOGOUT ERROR:", error.message);
      Alert.alert("Error", "Logout failed");
    }
  };

  const confirmLogout = () => {
    Alert.alert("Logout", "Do you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: handleLogout,
      },
    ]);
  };

  const fetchStudentData = async () => {
    try {
      if (!parent?.id) {
        setLoading(false);
        return;
      }

      setLoading(true);

      const res = await api.get(`/students/parent/${parent.id}`);
      setStudentData(res.data.student || null);
    } catch (error) {
      console.log("DASHBOARD ERROR:", error?.response?.data || error.message);
      setStudentData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentData();
  }, [parent?.id, refreshKey]);

  useFocusEffect(
    React.useCallback(() => {
      fetchStudentData();
    }, [parent?.id])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 10 }}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>Parent Dashboard</Text>
        <Text style={styles.heroName}>{parent?.full_name || "Parent"}</Text>
        <Text style={styles.heroSub}>
          Securely manage your child’s canteen spending
        </Text>

        <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Current Wallet Balance</Text>
        <Text style={styles.balanceValue}>
          ₹{studentData?.current_balance || 0}
        </Text>

        <View style={styles.topButtonsRow}>
          <TouchableOpacity style={styles.refreshBtn} onPress={fetchStudentData}>
            <Text style={styles.refreshBtnText}>Refresh Balance</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.profileBtn}
            onPress={() => navigation.navigate("Profile", { parent, studentData })}
          >
            <Text style={styles.profileBtnText}>View Profile</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Student</Text>
          <Text style={styles.infoValue}>
            {studentData?.full_name || "Not found"}
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Student ID</Text>
          <Text style={styles.infoValue}>
            {studentData?.student_unique_id || "N/A"}
          </Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Parent Phone</Text>
          <Text style={styles.infoValue}>
            {studentData?.parent_phone || "N/A"}
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Campus</Text>
          <Text style={styles.infoValue}>
            {studentData?.campus_name || "N/A"}
          </Text>
        </View>
      </View>

      <View style={styles.infoCardSingle}>
        <Text style={styles.infoLabel}>College</Text>
        <Text style={styles.infoValue}>
          {studentData?.college_name || "N/A"}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.actionCard}
        onPress={() => navigation.navigate("AddMoney", { studentData, parent })}
      >
        <View>
          <Text style={styles.actionTitle}>Add Money</Text>
          <Text style={styles.actionSub}>Top up wallet instantly</Text>
        </View>
        <Text style={styles.actionArrow}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionCard}
        onPress={() => navigation.navigate("Passbook", { studentData, parent })}
      >
        <View>
          <Text style={styles.actionTitle}>Passbook</Text>
          <Text style={styles.actionSub}>View wallet history and transactions</Text>
        </View>
        <Text style={styles.actionArrow}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionCard}
        onPress={() => navigation.navigate("Orders", { studentData, parent })}
      >
        <View>
          <Text style={styles.actionTitle}>Purchase History</Text>
          <Text style={styles.actionSub}>See all canteen orders and items</Text>
        </View>
        <Text style={styles.actionArrow}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionCard}
        onPress={() => navigation.navigate("SecretCode", { studentData, parent })}
      >
        <View>
          <Text style={styles.actionTitle}>Change Secret Code</Text>
          <Text style={styles.actionSub}>Update 6-digit payment code</Text>
        </View>
        <Text style={styles.actionArrow}>›</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  content: {
    padding: 18,
    paddingBottom: 30,
  },
  hero: {
    backgroundColor: "#0f172a",
    borderRadius: 24,
    padding: 24,
    marginBottom: 18,
  },
  heroLabel: {
    color: "#93c5fd",
    fontSize: 14,
    marginBottom: 6,
  },
  heroName: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "800",
  },
  heroSub: {
    color: "#cbd5e1",
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
  },
  logoutButton: {
    marginTop: 16,
    backgroundColor: "#dc2626",
    alignSelf: "flex-start",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  logoutButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  balanceCard: {
    backgroundColor: "#2563eb",
    borderRadius: 22,
    padding: 22,
    marginBottom: 16,
  },
  balanceLabel: {
    color: "#dbeafe",
    fontSize: 14,
  },
  balanceValue: {
    color: "#fff",
    fontSize: 34,
    fontWeight: "800",
    marginTop: 8,
  },
  topButtonsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  refreshBtn: {
    backgroundColor: "#ffffff",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  refreshBtnText: {
    color: "#1d4ed8",
    fontWeight: "700",
  },
  profileBtn: {
    backgroundColor: "#0f172a",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  profileBtnText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  infoRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  infoCard: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  infoCardSingle: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 16,
  },
  infoLabel: {
    color: "#64748b",
    fontSize: 13,
    marginBottom: 8,
  },
  infoValue: {
    color: "#0f172a",
    fontSize: 17,
    fontWeight: "700",
  },
  actionCard: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  actionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0f172a",
  },
  actionSub: {
    marginTop: 6,
    color: "#64748b",
    fontSize: 13,
  },
  actionArrow: {
    fontSize: 28,
    color: "#2563eb",
    fontWeight: "700",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});