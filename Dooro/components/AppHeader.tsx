import DeleteAccountModal from "@/components/DeleteAccountModal";
import { API_CONFIG } from "@/config/api";
import { Typography } from "@/theme/typography";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const SESSION_KEYS = ["token", "auth_token", "user", "cookies"];
const SECURE_STORE_KEYS = ["token", "auth_token"];

type Props = {
  title: string;
  subtitle?: string;

  showBack?: boolean;
  showHome?: boolean;

  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;

  showAccountMenu?: boolean;
};

export default function AppHeader({
  title,
  subtitle,

  showBack = true,
  showHome = false,

  rightIcon,
  onRightPress,

  showAccountMenu = true,
}: Props) {
  const [menuVisible, setMenuVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  const getStoredToken = async () => {
    for (const key of ["token", "auth_token"]) {
      const value = await AsyncStorage.getItem(key);
      if (value) return value;
    }
    return null;
  };

  const clearWebCookies = () => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;

    const cookies = document.cookie.split(";");
    for (const rawCookie of cookies) {
      const eqPos = rawCookie.indexOf("=");
      const name = (eqPos > -1 ? rawCookie.slice(0, eqPos) : rawCookie).trim();
      if (!name) continue;
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
    }
  };

  const clearSecureStoreKeys = async () => {
    if (Platform.OS === "web") return;

    try {
      const SecureStore = await import("expo-secure-store");
      if (typeof SecureStore.deleteItemAsync === "function") {
        await Promise.allSettled(
          SECURE_STORE_KEYS.map((key) => SecureStore.deleteItemAsync(key))
        );
      }
    } catch {
      // Ignore if expo-secure-store is not present in this build
    }
  };

  const clearSessionAndRedirect = async () => {
    await Promise.allSettled([
      AsyncStorage.multiRemove(SESSION_KEYS),
      clearSecureStoreKeys(),
    ]);
    clearWebCookies();
    router.replace("/login");
  };

  const handleLogout = async () => {
    setMenuVisible(false);

    try {
      const token = await getStoredToken();
      if (token && API_CONFIG.LOGOUT) {
        await fetch(API_CONFIG.LOGOUT, {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }).catch(() => {});
      }
    } finally {
      await clearSessionAndRedirect();
    }
  };

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={["#c42d6a", "#e8558e"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.decorLayer} pointerEvents="none">
          <View style={styles.circle1} />
          <View style={styles.circle2} />
        </View>

        {/* TOP ROW */}
        <View style={styles.topRow}>
          <View style={styles.leftActions}>
            {showBack && (
              <TouchableOpacity
                style={styles.iconButton}
                activeOpacity={0.85}
                onPress={() => router.back()}
              >
                <Ionicons name="arrow-back" size={20} color="#fff" />
              </TouchableOpacity>
            )}

            {showHome && (
              <TouchableOpacity
                style={styles.iconButton}
                activeOpacity={0.85}
                onPress={() => router.replace("/home")}
              >
                <Ionicons name="home-outline" size={20} color="#fff" />
              </TouchableOpacity>
            )}
          </View>

          {showAccountMenu && (
            <TouchableOpacity
              style={styles.topRightButton}
              activeOpacity={0.85}
              onPress={() => setMenuVisible(true)}
            >
              <Ionicons name="settings-outline" size={20} color="#fff" />
            </TouchableOpacity>
          )}
        </View>

        {/* CONTENT */}
        <View style={styles.contentRow}>
          <View style={{ flex: 1 }}>
            {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            <Text style={styles.title}>{title}</Text>
          </View>

          {!!rightIcon && (
            <TouchableOpacity
              style={styles.actionButton}
              activeOpacity={0.85}
              onPress={onRightPress}
            >
              <Ionicons name={rightIcon} size={22} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>

      {/* SETTINGS DROPDOWN */}
      <Modal
        transparent
        visible={menuVisible}
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable
          style={styles.backdrop}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.menuCard}>
            <TouchableOpacity
              style={styles.menuItem}
              activeOpacity={0.75}
              onPress={handleLogout}
            >
              <Ionicons name="log-out-outline" size={18} color="#1f2937" />
              <Text style={styles.menuText}>Logout</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.menuItem}
              activeOpacity={0.75}
              onPress={() => {
                setMenuVisible(false);
                setDeleteModalVisible(true);
              }}
            >
              <Ionicons name="trash-outline" size={18} color="#dc2626" />
              <Text style={[styles.menuText, styles.dangerText]}>
                Delete Account
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>

      {/* DELETE ACCOUNT MODAL */}
      <DeleteAccountModal
        visible={deleteModalVisible}
        onClose={() => setDeleteModalVisible(false)}
        onDeleted={clearSessionAndRedirect}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: "relative", zIndex: 20 },
  header: {
    height: 185,
    paddingTop: 50,
    paddingHorizontal: 22,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  decorLayer: {
    ...StyleSheet.absoluteFillObject,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
  },
  circle1: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.08)",
    top: -30,
    right: -20,
  },
  circle2: {
    position: "absolute",
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(255,255,255,0.08)",
    bottom: 0,
    left: -10,
  },
  topRow: {
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  leftActions: { flexDirection: "row", alignItems: "center", gap: 10 },
  topRightButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 4,
    backgroundColor: "rgba(255,255,255,0.18)",
    justifyContent: "center",
    alignItems: "center",
  },
  contentRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingBottom: 24,
  },
  title: {
    color: "#fff",
    fontFamily: Typography.fontFamily.bold,
    marginTop: 4,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  subtitle: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 14,
    fontFamily: Typography.fontFamily.regular,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.18)",
    justifyContent: "center",
    alignItems: "center",
  },
  actionButton: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.16)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.15)" },
  menuCard: {
    position: "absolute",
    top: 98,
    right: 24,
    width: 185,
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingVertical: 6,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  menuText: {
    fontSize: 14,
    fontFamily: Typography.fontFamily.regular,
    color: "#1f2937",
  },
  dangerText: { color: "#dc2626" },
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginHorizontal: 10,
  },
});
