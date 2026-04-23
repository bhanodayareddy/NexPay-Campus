import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import api from "../services/api";

export default function RegisterScreen({ navigation }) {
  const [loading, setLoading] = useState(false);

  const [parentName, setParentName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [studentName, setStudentName] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [campusName, setCampusName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [secretCode, setSecretCode] = useState("");

  const validateForm = () => {
    const cleanParentName = parentName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.replace(/\D/g, "");
    const cleanPassword = password;
    const cleanStudentName = studentName.trim();
    const cleanCollege = collegeName.trim();
    const cleanCampus = campusName.trim();
    const cleanStudentId = studentId.trim();
    const cleanSecretCode = secretCode.trim();

    if (
      !cleanParentName ||
      !cleanEmail ||
      !cleanPhone ||
      !cleanPassword ||
      !cleanStudentName ||
      !cleanCollege ||
      !cleanCampus ||
      !cleanSecretCode
    ) {
      Alert.alert("Error", "Please fill all required fields");
      return false;
    }

    if (cleanParentName.length < 3) {
      Alert.alert("Error", "Parent name must be at least 3 characters");
      return false;
    }

    if (cleanStudentName.length < 3) {
      Alert.alert("Error", "Student name must be at least 3 characters");
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      Alert.alert("Error", "Please enter a valid email");
      return false;
    }

    if (!/^\d{10}$/.test(cleanPhone)) {
      Alert.alert("Error", "Phone number must be exactly 10 digits");
      return false;
    }

    if (cleanPassword.length < 4) {
      Alert.alert("Error", "Password must be at least 4 characters");
      return false;
    }

    if (cleanStudentId && cleanStudentId.length < 3) {
      Alert.alert("Error", "Student ID must be at least 3 characters");
      return false;
    }

    if (cleanCollege.length < 2) {
      Alert.alert("Error", "Please enter a valid college name");
      return false;
    }

    if (cleanCampus.length < 2) {
      Alert.alert("Error", "Please enter a valid campus name");
      return false;
    }

    if (!/^\d{6}$/.test(cleanSecretCode)) {
      Alert.alert("Error", "Secret code must be exactly 6 digits");
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);

      const res = await api.post("/parents/register-with-student", {
        parent_full_name: parentName.trim(),
        parent_phone: phone.replace(/\D/g, ""),
        parent_email: email.trim().toLowerCase(),
        parent_password: password,
        student_full_name: studentName.trim(),
        student_unique_id: studentId.trim() || null,
        secret_code: secretCode.trim(),
        college_name: collegeName.trim(),
        campus_name: campusName.trim(),
      });

      console.log("REGISTER SUCCESS:", res.data);

      Alert.alert("Success", "Parent and student registered successfully", [
        {
          text: "OK",
          onPress: () => navigation.navigate("Login"),
        },
      ]);
    } catch (error) {
      console.log("REGISTER ERROR:", error?.response?.data || error.message);

      Alert.alert(
        "Error",
        error?.response?.data?.message || error?.message || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerCard}>
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>NP</Text>
        </View>
        <Text style={styles.title}>NexPay Parent Registration</Text>
        <Text style={styles.subtitle}>
          Create parent account and student profile in one step
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Parent Details</Text>

        <TextInput
          style={styles.input}
          placeholder="Parent Full Name"
          value={parentName}
          onChangeText={setParentName}
        />

        <TextInput
          style={styles.input}
          placeholder="Parent Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <TextInput
          style={styles.input}
          placeholder="Parent Phone Number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          maxLength={15}
        />

        <TextInput
          style={styles.input}
          placeholder="Parent Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Student Details</Text>

        <TextInput
          style={styles.input}
          placeholder="Student Full Name"
          value={studentName}
          onChangeText={setStudentName}
        />

        <TextInput
          style={styles.input}
          placeholder="College Name"
          value={collegeName}
          onChangeText={setCollegeName}
        />

        <TextInput
          style={styles.input}
          placeholder="Campus Name"
          value={campusName}
          onChangeText={setCampusName}
        />

        <TextInput
          style={styles.input}
          placeholder="Student ID (optional)"
          value={studentId}
          onChangeText={setStudentId}
        />

        <TextInput
          style={styles.input}
          placeholder="6-digit Secret Code"
          value={secretCode}
          onChangeText={setSecretCode}
          keyboardType="numeric"
          maxLength={6}
          secureTextEntry
        />
      </View>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleRegister}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Register</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.navigate("Login")}
        style={styles.loginLinkWrap}
      >
        <Text style={styles.loginLink}>Already registered? Login</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  headerCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 22,
    marginBottom: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  logoBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  logoText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1d4ed8",
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 14,
  },
  input: {
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    fontSize: 15,
    color: "#0f172a",
  },
  button: {
    backgroundColor: "#16a34a",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  loginLinkWrap: {
    marginTop: 16,
    alignItems: "center",
  },
  loginLink: {
    color: "#2563eb",
    fontWeight: "600",
    fontSize: 15,
  },
});