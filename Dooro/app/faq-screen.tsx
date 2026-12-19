import AppHeader from "@/components/AppHeader";
import { API_CONFIG } from "@/config/api"; // 👈 adjust path to wherever API_CONFIG lives
import { Feather, Ionicons } from "@expo/vector-icons";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  LayoutAnimation,
  Linking,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from "react-native";

if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

// Prefilled message when the WhatsApp chat opens
const WHATSAPP_MESSAGE = "Hello, I have a question about shutter insurance.";

const TERMS_URL = `${API_CONFIG.API_WebSite}term-condition.php`;
const PRIVACY_URL = `${API_CONFIG.API_WebSite}privacy.php`;

const openLink = async (url: string) => {
  try {
    await WebBrowser.openBrowserAsync(url);
  } catch {
    Alert.alert("Error", "Unable to open the link. Please try again.");
  }
};

type FaqItem = {
  id: number;
  question: string;
  answer: string;
};

/**
 * API format (inside "content"):
 *
 *   Q: Question here?
 *   A: Answer here.
 *
 *   Q: Next question?
 *   A: Next answer.
 */
const parseFaqText = (text: string): FaqItem[] => {
  const items: FaqItem[] = [];
  if (!text) return items;

  // Normalize line endings and literal "\n" sequences (in case API sends them escaped)
  const normalized = text.replace(/\r\n/g, "\n").replace(/\\n/g, "\n");

  // Split into blocks at every line that starts with "Q:"
  const blocks = normalized.split(/\n(?=\s*Q\s*[:：]\s*)/i);

  for (const block of blocks) {
    const match = block.match(
      /^\s*Q\s*[:：]\s*([\s\S]*?)\n\s*A\s*[:：]\s*([\s\S]*)$/i
    );
    if (!match) continue;

    const question = match[1].replace(/\s*\n\s*/g, " ").trim();
    const answer = match[2].trim();

    if (question && answer) {
      items.push({ id: items.length + 1, question, answer });
    }
  }

  return items;
};

// Pulls the FAQ text out of common response shapes
const extractText = (json: any): string => {
  if (typeof json === "string") return json;
  const v =
    json?.content ??
    json?.faq ??
    json?.text ??
    json?.data?.content ??
    json?.data?.faq ??
    json?.data?.text ??
    json?.data;
  return typeof v === "string" ? v : "";
};

// WhatsApp number from API: {whatsapp_number: ".."} or {data: {whatsapp_number: ".."}}
const extractWhatsapp = (json: any): string => {
  const v = json?.whatsapp_number ?? json?.data?.whatsapp_number;
  return typeof v === "string" || typeof v === "number" ? String(v).trim() : "";
};

export default function FaqScreen() {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [whatsapp, setWhatsapp] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);

  const fetchFaqs = useCallback(async () => {
    try {
      const res = await fetch(API_CONFIG.FAQ, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);

      const json = await res.json();
      setFaqs(parseFaqText(extractText(json)));
      setWhatsapp(extractWhatsapp(json));
      setError("");
    } catch (err) {
      console.log("FAQ LOAD ERROR:", err);
      setError(
        "Unable to load FAQs. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchFaqs();
  }, [fetchFaqs]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchFaqs();
  };

  const retry = () => {
    setLoading(true);
    fetchFaqs();
  };

  const toggle = (id: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenId((prev) => (prev === id ? null : id));
  };

  // wa.me needs digits only: "+447471900009" -> "447471900009"
  const waDigits = whatsapp.replace(/\D/g, "");

  const openWhatsApp = async () => {
    if (!waDigits) return;
    const url = `https://wa.me/${waDigits}?text=${encodeURIComponent(
      WHATSAPP_MESSAGE
    )}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert("WhatsApp", "Unable to open WhatsApp on this device.");
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="light" />

      <AppHeader
        title="FAQs"
        subtitle="Frequently asked questions"
        showBack={true}
      />

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#c42d6a"
            colors={["#c42d6a"]}
          />
        }
      >
        {loading && (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#c42d6a" />
          </View>
        )}

        {!loading && error !== "" && faqs.length === 0 && (
          <View style={styles.center}>
            <Text style={styles.message}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={retry}>
              <Text style={styles.retryText}>Try again</Text>
            </TouchableOpacity>
          </View>
        )}

        {!loading && error === "" && faqs.length === 0 && (
          <View style={styles.center}>
            <Text style={styles.message}>No FAQs available right now.</Text>
          </View>
        )}

        {faqs.map((item) => {
          const isOpen = openId === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              style={styles.card}
              activeOpacity={0.9}
              onPress={() => toggle(item.id)}
            >
              <View style={styles.questionRow}>
                <Text style={styles.question}>{item.question}</Text>
                <Feather
                  name={isOpen ? "chevron-up" : "chevron-down"}
                  size={20}
                  color="#c42d6a"
                />
              </View>

              {isOpen && <Text style={styles.answer}>{item.answer}</Text>}
            </TouchableOpacity>
          );
        })}

        {/* WhatsApp contact: shown after the FAQs, number comes from API */}
        {!loading && waDigits !== "" && (
          <TouchableOpacity
            style={styles.waButton}
            activeOpacity={0.85}
            onPress={openWhatsApp}
          >
            <Ionicons name="logo-whatsapp" size={24} color="#fff" />
            <Text style={styles.waButtonText}>Contact us on WhatsApp</Text>
          </TouchableOpacity>
        )}

        {/* Legal links */}
        {!loading && (
          <View style={styles.legalRow}>
            <Text style={styles.legalLink} onPress={() => openLink(TERMS_URL)}>
              Terms & Conditions
            </Text>
            <Text style={styles.legalDot}>•</Text>
            <Text
              style={styles.legalLink}
              onPress={() => openLink(PRIVACY_URL)}
            >
              Privacy Policy
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f7ff",
  },

  body: {
    padding: 20,
    paddingBottom: 40,
  },

  center: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },

  message: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 20,
  },

  retryBtn: {
    marginTop: 16,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#c42d6a",
  },

  retryText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 18,
    marginBottom: 14,

    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },

  questionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  question: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700",
    color: "#3a0a1e",
    lineHeight: 22,
  },

  answer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f1f1f1",
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 20,
  },

  // WhatsApp button
  waButton: {
    marginTop: 10,
    backgroundColor: "#25D366",
    borderRadius: 24,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,

    shadowColor: "#25D366",
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 3,
  },

  waButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },

  // Terms & Privacy links
  legalRow: {
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  legalLink: {
    fontSize: 13,
    fontWeight: "600",
    color: "#e0377a",
    textDecorationLine: "underline",
  },

  legalDot: {
    fontSize: 13,
    color: "#9ca3af",
  },
});
