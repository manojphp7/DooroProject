import AppHeader from "@/components/AppHeader";
import { API_CONFIG } from "@/config/api"; // 👈 adjust path to wherever API_CONFIG lives
import { Feather } from "@expo/vector-icons";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    LayoutAnimation,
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

type FaqItem = {
  id: string | number;
  question: string;
  answer: string;
};

// Handles common response shapes: [..], {data: [..]}, {faqs: [..]}, {results: [..]}
const normalize = (json: any): FaqItem[] => {
  const list = Array.isArray(json)
    ? json
    : (json?.data ?? json?.faqs ?? json?.results ?? []);

  if (!Array.isArray(list)) return [];

  return list.map((item: any, index: number) => ({
    id: item.id ?? item._id ?? index,
    question: item.question ?? item.title ?? "",
    answer: item.answer ?? item.description ?? item.content ?? "",
  }));
};

export default function FaqScreen() {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | number | null>(null);

  const fetchFaqs = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch(API_CONFIG.FAQ, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) throw new Error(`Request failed (${res.status})`);

      const json = await res.json();
      setFaqs(normalize(json));
    } catch (err: any) {
      console.log("FAQ LOAD ERROR:", err);
      setError("Unable to load FAQs. Please try again.");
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

  const toggle = (id: string | number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenId((prev) => (prev === id ? null : id));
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

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#c42d6a" />
        </View>
      ) : (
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
          {error ? (
            <View style={styles.stateBox}>
              <Feather name="alert-circle" size={36} color="#c42d6a" />
              <Text style={styles.stateText}>{error}</Text>
              <TouchableOpacity
                style={styles.retryBtn}
                activeOpacity={0.85}
                onPress={() => {
                  setLoading(true);
                  fetchFaqs();
                }}
              >
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : faqs.length === 0 ? (
            <View style={styles.stateBox}>
              <Feather name="help-circle" size={36} color="#c42d6a" />
              <Text style={styles.stateText}>No FAQs available right now.</Text>
            </View>
          ) : (
            faqs.map((item) => {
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
            })
          )}
        </ScrollView>
      )}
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

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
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

  stateBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 12,
  },

  stateText: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
  },

  retryBtn: {
    marginTop: 4,
    backgroundColor: "#c42d6a",
    paddingHorizontal: 28,
    paddingVertical: 10,
    borderRadius: 30,
  },

  retryText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
});
