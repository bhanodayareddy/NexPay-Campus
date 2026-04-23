import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
} from "react-native";
import api from "../services/api";

export default function SecretCodeScreen({ route }) {
  const studentData = route.params?.studentData;
  const studentId =
    studentData?.student_unique_id || studentData?.parent_phone || "";

  const [newCode, setNewCode] = useState("");

  const handleChangeCode = async () => {
    try {
      if (!studentId) {
        Alert.alert("Error", "Linked student not found");
        return;
      }

      if (!newCode) {
        Alert.alert("Error", "Enter new secret code");
        return;
      }

      if (!/^\d{6}$/.test(newCode)) {
        Alert.alert("Error", "Secret code must be exactly 6 digits");
        return;
      }

      await api.patch(`/students/${studentId}/secret-code`, {
        new_secret_code: newCode,
      });

      Alert.alert("Success", "Secret code updated successfully");
      setNewCode("");
    } catch (error) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to update secret code"
      );
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>Security Settings</Text>
        <Text style={styles.heroTitle}>Change Secret Code</Text>
        <Text style={styles.heroSub}>
          Update your child’s 6-digit secure payment code
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Linked Student</Text>
        <TextInput
          style={[styles.input, { backgroundColor: "#eef2ff" }]}
          value={studentId}
          editable={false}
        />

        <Text style={styles.label}>New 6-digit Secret Code</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter new secret code"
          placeholderTextColor="#94a3b8"
          value={newCode}
          onChangeText={setNewCode}
          keyboardType="numeric"
          maxLength={6}
          secureTextEntry
        />

        <TouchableOpacity style={styles.primaryButton} onPress={handleChangeCode}>
          <Text style={styles.primaryButtonText}>Update Secret Code</Text>
        </TouchableOpacity>

        <View style={styles.tipBox}>
          <Text style={styles.tipTitle}>Security Tips</Text>
          <Text style={styles.tipText}>
            • Use a unique 6-digit code{"\n"}
            • Avoid easy numbers like 123456{"\n"}
            • Do not share the code with others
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
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 8,
    marginTop: 4,
  },
  input: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 14,
    color: "#0f172a",
    fontSize: 15,
  },
  primaryButton: {
    backgroundColor: "#f59e0b",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 6,
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 16,
  },
  tipBox: {
    marginTop: 16,
    backgroundColor: "#fff7ed",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#fed7aa",
  },
  tipTitle: {
    color: "#9a3412",
    fontWeight: "800",
    marginBottom: 8,
  },
  tipText: {
    color: "#9a3412",
    lineHeight: 20,
    fontSize: 13,
  },
});