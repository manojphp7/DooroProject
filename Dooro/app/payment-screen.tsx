import ProgressHeader from "@/components/ProgressHeader";
import { API_CONFIG } from "@/config/api";
import { Typography } from "@/theme/typography";
import { StripeProvider, usePaymentSheet } from "@stripe/stripe-react-native";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

function PaymentScreenContent() {
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<any>(null);

  const { initPaymentSheet, presentPaymentSheet } = usePaymentSheet();

  useEffect(() => {
    let isActive = true;

    const loadPlan = async () => {
      try {
        const savedPlan = await SecureStore.getItemAsync("selected_plan");
        const policyId = await SecureStore.getItemAsync("policy_id");

        console.log("policy_id:", policyId);

        if (savedPlan && isActive) {
          setPlan(JSON.parse(savedPlan));
        }
      } catch (error) {
        console.log("Failed to load selected plan:", error);
        Alert.alert("Error", "Unable to load your selected plan.");
      }
    };

    loadPlan();

    return () => {
      isActive = false;
    };
  }, []);

  const fetchPaymentSheetParams = async () => {
    try {
      const token = await SecureStore.getItemAsync("token");
      const policyId = await SecureStore.getItemAsync("policy_id");

      if (!token || !policyId) {
        Alert.alert(
          "Error",
          "Your session or policy details are missing. Please try again."
        );
        return null;
      }

      const response = await fetch(API_CONFIG.CREATE_PAYMENT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ policy_id: policyId }),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Error", data.message || "Payment failed");
        return null;
      }

      if (!data?.client_secret || !data?.payment_intent_id) {
        Alert.alert(
          "Error",
          "Invalid payment details received from the server."
        );
        return null;
      }

      return {
        clientSecret: data.client_secret as string,
        paymentIntentId: data.payment_intent_id as string,
      };
    } catch (error) {
      console.log("Failed to fetch payment sheet parameters:", error);
      Alert.alert("Error", "Something went wrong while preparing the payment.");
      return null;
    }
  };

  const initializePaymentSheet = async () => {
    const paymentData = await fetchPaymentSheetParams();

    if (!paymentData) {
      return null;
    }

    const { error } = await initPaymentSheet({
      merchantDisplayName: "Dooro",
      paymentIntentClientSecret: paymentData.clientSecret,
      allowsDelayedPaymentMethods: true,
      defaultBillingDetails: {
        name: "Customer",
      },
      googlePay: {
        merchantCountryCode: "GB",
        currencyCode: "GBP",
        testEnv: true,
      },
      appearance: {
        colors: {
          primary: "#e0377a",
          background: "#fff7fb",
          componentBackground: "#ffffff",
          componentBorder: "#f3d5e3",
          componentText: "#111827",
          primaryText: "#111827",
          secondaryText: "#6b7280",
          placeholderText: "#9ca3af",
          icon: "#e0377a",
        },
        shapes: {
          borderRadius: 18,
          shadow: {
            opacity: 0,
          },
        },
      },
      returnURL: "com.app.dooro://stripe-redirect",
    });

    if (error) {
      Alert.alert(error.code, error.message);
      return null;
    }

    return paymentData;
  };

  const clearTempData = async () => {
    await SecureStore.deleteItemAsync("shop_details");
    await SecureStore.deleteItemAsync("shop_images");
    await SecureStore.deleteItemAsync("selected_plan");
    await SecureStore.deleteItemAsync("policy_id");
  };

  const openPaymentSheet = async () => {
    if (loading) return;

    try {
      setLoading(true);

      const paymentData = await initializePaymentSheet();

      if (!paymentData) {
        return;
      }

      console.log("Payment intent:", paymentData.paymentIntentId);

      const { error } = await presentPaymentSheet();

      const token = await SecureStore.getItemAsync("token");
      const policyId = await SecureStore.getItemAsync("policy_id");

      if (!token || !policyId) {
        Alert.alert("Error", "Your session or policy details are missing.");
        return;
      }

      // Report a failed or cancelled payment to the backend.
      if (error) {
        await fetch(API_CONFIG.PAYMENT_FAILED, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ policy_id: policyId }),
        });

        Alert.alert("Payment Failed", error.message);
        return;
      }

      const response = await fetch(API_CONFIG.PAYMENT_SUCCESS, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          policy_id: policyId,
          payment_intent_id: paymentData.paymentIntentId,
        }),
      });

      const data = await response.json();
      console.log("Payment confirmation response:", data);

      if (!response.ok) {
        Alert.alert("Error", data.message || "Payment update failed");
        return;
      }

      await clearTempData();
      router.replace("/policies-screen");
    } catch (error) {
      console.log("Payment process failed:", error);
      Alert.alert(
        "Error",
        "Something went wrong while processing your payment."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ProgressHeader
        step={3}
        title="Complete payment"
        subtitle="Secure your shutter insurance instantly"
      />

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        {/* SUMMARY CARD */}
        <View style={styles.summaryCard}>
          <View style={styles.iconWrap}>
            <Text style={styles.icon}>🛡️</Text>
          </View>

          <Text style={styles.summaryTitle}>Policy Summary</Text>

          <View style={styles.row}>
            <Text style={styles.label}>Plan</Text>
            <Text style={styles.value}>{plan?.plan_name || "-"}</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.label}>Coverage Duration</Text>
            <Text style={styles.value}>1 Year</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalAmount}>
              {plan?.symbol}
              {plan?.payment_amount}
            </Text>
          </View>
        </View>

        {/* PAYMENT METHODS */}
        <View style={styles.paymentCard}>
          <Text style={styles.paymentTitle}>Accepted Payment Methods</Text>

          <View style={styles.methodRow}>
            <View style={styles.method}>
              <Text style={styles.methodText}>💳 Cards</Text>
            </View>
            <View style={styles.method}>
              <Text style={styles.methodText}>🍎 Apple Pay</Text>
            </View>
            <View style={styles.method}>
              <Text style={styles.methodText}>🟢 Google Pay</Text>
            </View>
          </View>

          <Text style={styles.note}>
            All payments are encrypted and securely processed by Stripe.
          </Text>
        </View>
      </ScrollView>

      {/* FOOTER */}
      <View style={styles.footer}>
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.payButton}
          onPress={openPaymentSheet}
          disabled={loading || !plan}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.payButtonText}>
              Pay {plan?.symbol}
              {plan?.payment_amount}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function PaymentScreen() {
  const [stripeKeyState, setStripeKeyState] = useState("");
  const [stripeKeyLoading, setStripeKeyLoading] = useState(true);
  const [stripeKeyError, setStripeKeyError] = useState("");

  const getStripeKey = async () => {
    setStripeKeyLoading(true);
    setStripeKeyError("");
    setStripeKeyState("");

    try {
      const token = await SecureStore.getItemAsync("token");

      if (!token) {
        throw new Error("Authentication token not found. Please log in again.");
      }

      const response = await fetch(API_CONFIG.STRIPE, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message || "Unable to fetch Stripe configuration."
        );
      }

      if (
        typeof data?.publishable_key !== "string" ||
        !data.publishable_key.trim()
      ) {
        throw new Error(
          "Stripe publishable key was not received from the server."
        );
      }

      setStripeKeyState(data.publishable_key.trim());
    } catch (error) {
      console.log("Failed to fetch Stripe publishable key:", error);
      setStripeKeyError(
        error instanceof Error
          ? error.message
          : "Unable to load payment configuration. Please try again."
      );
    } finally {
      setStripeKeyLoading(false);
    }
  };

  useEffect(() => {
    getStripeKey();
  }, []);

  // Do not mount StripeProvider until its publishable key has been received.
  if (stripeKeyLoading) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color="#e0377a" />
        <Text style={styles.loadingText}>Loading payment options...</Text>
      </View>
    );
  }

  if (!stripeKeyState) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.errorText}>
          {stripeKeyError || "Unable to load Stripe payment options."}
        </Text>
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.retryButton}
          onPress={getStripeKey}
        >
          <Text style={styles.payButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <StripeProvider
      publishableKey={stripeKeyState}
      merchantIdentifier="merchant.com.app.dooro"
      urlScheme="com.app.dooro"
    >
      <PaymentScreenContent />
    </StripeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff7fb",
  },
  centeredContainer: {
    flex: 1,
    backgroundColor: "#fff7fb",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingText: {
    color: "#6b7280",
    fontFamily: Typography.fontFamily.medium,
    fontSize: 15,
    marginTop: 14,
  },
  errorText: {
    color: "#b91c1c",
    fontFamily: Typography.fontFamily.medium,
    fontSize: 15,
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    minWidth: 140,
    height: 50,
    borderRadius: 16,
    backgroundColor: "#e0377a",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 40,
  },
  summaryCard: {
    backgroundColor: "#fff",
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: "#f3d5e3",
  },
  iconWrap: {
    width: 74,
    height: 74,
    borderRadius: 24,
    backgroundColor: "#e0377a",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: 18,
  },
  icon: {
    fontSize: 34,
  },
  summaryTitle: {
    color: "#111827",
    fontFamily: Typography.fontFamily.bold,
    fontSize: 24,
    textAlign: "center",
    marginBottom: 26,
    letterSpacing: -0.7,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  label: {
    color: "#6b7280",
    fontFamily: Typography.fontFamily.medium,
    fontSize: 15,
  },
  value: {
    color: "#111827",
    fontFamily: Typography.fontFamily.bold,
    fontSize: 15,
  },
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginVertical: 18,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    color: "#111827",
    fontFamily: Typography.fontFamily.bold,
    fontSize: 18,
  },
  totalAmount: {
    color: "#e0377a",
    fontFamily: Typography.fontFamily.bold,
    fontSize: 28,
    letterSpacing: -1,
  },
  paymentCard: {
    backgroundColor: "#fff",
    borderRadius: 28,
    padding: 24,
    borderWidth: 1,
    borderColor: "#f3d5e3",
    marginTop: 20,
  },
  paymentTitle: {
    color: "#111827",
    fontFamily: Typography.fontFamily.bold,
    fontSize: 18,
    marginBottom: 18,
  },
  methodRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  method: {
    backgroundColor: "#fff3f8",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  methodText: {
    color: "#e0377a",
    fontFamily: Typography.fontFamily.bold,
    fontSize: 14,
  },
  note: {
    color: "#6b7280",
    fontFamily: Typography.fontFamily.medium,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 20,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderColor: "#f3e8ef",
    backgroundColor: "#fff7fb",
  },
  payButton: {
    height: 60,
    borderRadius: 20,
    backgroundColor: "#e0377a",
    justifyContent: "center",
    alignItems: "center",
  },
  payButtonText: {
    color: "#fff",
    fontFamily: Typography.fontFamily.bold,
    fontSize: 17,
    letterSpacing: 0.2,
  },
});
