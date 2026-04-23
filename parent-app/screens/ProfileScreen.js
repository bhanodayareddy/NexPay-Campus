import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";

export default function ProfileScreen({ route }) {
  const parent = route.params?.parent;
  const studentData = route.params?.studentData;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>Profile</Text>
        <Text style={styles.heroTitle}>Parent & Student Details</Text>
        <Text style={styles.heroSub}>
          Trusted profile information for account verification and management
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Parent Details</Text>

        <View style={styles.item}>
          <Text style={styles.label}>Parent Name</Text>
          <Text style={styles.value}>{parent?.full_name || "N/A"}</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{parent?.email || "N/A"}</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>Phone</Text>
          <Text style={styles.value}>{parent?.phone || "N/A"}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Student Details</Text>

        <View style={styles.item}>
          <Text style={styles.label}>Student Name</Text>
          <Text style={styles.value}>{studentData?.full_name || "N/A"}</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>Student ID</Text>
          <Text style={styles.value}>
            {studentData?.student_unique_id || "N/A"}
          </Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>Parent Phone</Text>
          <Text style={styles.value}>{studentData?.parent_phone || "N/A"}</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>College</Text>
          <Text style={styles.value}>{studentData?.college_name || "N/A"}</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>Campus</Text>
          <Text style={styles.value}>{studentData?.campus_name || "N/A"}</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>Current Balance</Text>
          <Text style={[styles.value, styles.balance]}>
            ₹{studentData?.current_balance || 0}
          </Text>
        </View>
      </View>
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
  heroTitle: {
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
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 14,
  },
  item: {
    backgroundColor: "#f8fafc",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  label: {
    color: "#64748b",
    fontSize: 13,
    marginBottom: 6,
  },
  value: {
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "700",
  },
  balance: {
    color: "#16a34a",
  },
});