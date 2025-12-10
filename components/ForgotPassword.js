import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { resetPassword } from "../firebaseConfig";

export default function ForgotPassword({
  visible,
  onClose,
  defaultEmail = "",
}) {
  const [email, setEmail] = useState(defaultEmail || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setEmail(defaultEmail || "");
    setMessage("");
    setError("");
    setLoading(false);
  }, [visible, defaultEmail]);

  async function handleSend() {
    setError("");
    setMessage("");
    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email.trim());
      setMessage(
        "If an account exists for that email, a password reset link was sent. Check your inbox."
      );
    } catch (e) {
      console.warn("Reset password failed", e);
      setError((e && (e.code ? `${e.code}: ` : "")) + (e.message || String(e)));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.hint}>
            Enter your email and we'll send a password reset link.
          </Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          {message ? <Text style={styles.message}>{message}</Text> : null}
          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={{ flexDirection: "row", marginTop: 12 }}>
            <TouchableOpacity
              style={[styles.btn, { flex: 1, marginRight: 6 }]}
              onPress={handleSend}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#4a314d" />
              ) : (
                <Text style={styles.btnText}>Send Link</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, styles.cancel, { flex: 1, marginLeft: 6 }]}
              onPress={() => onClose && onClose()}
              disabled={loading}
            >
              <Text style={[styles.btnText, styles.cancelText]}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: 320,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    alignItems: "stretch",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
  },
  title: { fontSize: 16, fontWeight: "700", color: "#4a314d" },
  hint: { color: "#6b5463", marginTop: 8, marginBottom: 8 },
  input: {
    width: "100%",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#f0e6f6",
    backgroundColor: "#fff",
  },
  btn: {
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#f3e8ff",
    alignItems: "center",
  },
  btnText: { color: "#4a314d", fontWeight: "700" },
  cancel: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#f0e6f6" },
  cancelText: { color: "#9a7f96" },
  message: { color: "#2b7a4b", marginTop: 8 },
  error: { color: "#c44", marginTop: 8 },
});
