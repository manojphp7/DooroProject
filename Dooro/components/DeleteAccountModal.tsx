import { API_CONFIG } from "@/config/api";
import { Typography } from "@/theme/typography";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const TOKEN_KEYS = ["token", "auth_token"];

type Props = {
  visible: boolean;
  onClose: () => void;
  onDeleted: () => void | Promise<void>;
};

export default function DeleteAccountModal({
  visible,
  onClose,
  onDeleted,
}: Props) {
  const [loading, setLoading] = useState(false);

  const getStoredToken = async () => {
    try {
      const SecureStore = await import("expo-secure-store");
      return await SecureStore.getItemAsync("token");
    } catch {
      return null;
    }
  };

  const handleConfirmDelete = async () => {
    try {
      setLoading(true);

      const token = await getStoredToken();
      if (!token) {
        onClose();
        await onDeleted();
        return;
      }

      const res = await fetch(API_CONFIG.DELETE_ACCOUNT, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        Alert.alert(
          "Error",
          data?.message || "Could not delete account. Please try again."
        );
        return;
      }

      onClose();
      await onDeleted(); // immediately logs out locally & redirects
      Alert.alert("Account Deleted", "Your account has been deleted.");
    } catch {
      Alert.alert("Network Error", "Unable to reach the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={() => {
        if (!loading) onClose();
      }}
    >
      <Pressable
        style={styles.backdrop}
        onPress={() => {
          if (!loading) onClose();
        }}
      >
        <Pressable style={styles.card} onPress={() => {}}>
          <TouchableOpacity
            style={styles.closeBtn}
            activeOpacity={0.75}
            disabled={loading}
            onPress={onClose}
          >
            <Ionicons name="close" size={20} color="#4b5563" />
          </TouchableOpacity>

          <View style={styles.iconBadge}>
            <Ionicons name="warning-outline" size={26} color="#dc2626" />
          </View>

          <Text style={styles.title}>Delete Account</Text>

          <Text style={styles.message}>
            If you delete your account, all active policies will be terminated,
            and this action cannot be undone.
          </Text>

          <TouchableOpacity
            style={[styles.dangerBtn, loading && styles.disabledBtn]}
            activeOpacity={0.85}
            disabled={loading}
            onPress={handleConfirmDelete}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.dangerBtnText}>
                Permanently delete my account
              </Text>
            )}
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 22,
  },
  card: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingTop: 26,
    paddingHorizontal: 20,
    paddingBottom: 20,
    position: "relative",
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
  },
  closeBtn: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
  },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#fee2e2",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontFamily: Typography.fontFamily.bold,
    color: "#111827",
    textAlign: "center",
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    lineHeight: 21,
    fontFamily: Typography.fontFamily.regular,
    color: "#4b5563",
    textAlign: "center",
    marginBottom: 20,
  },
  dangerBtn: {
    backgroundColor: "#dc2626",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  disabledBtn: {
    opacity: 0.7,
  },
  dangerBtnText: {
    color: "#fff",
    fontSize: 14,
    fontFamily: Typography.fontFamily.bold,
  },
});
