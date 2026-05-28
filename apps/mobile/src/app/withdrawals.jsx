import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import ScreenHeader from "@/components/ScreenHeader";
import Pill from "@/components/Pill";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";

export default function WithdrawalsScreen() {
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("upi");
  const [details, setDetails] = useState("");
  const [err, setErr] = useState(null);
  const [ok, setOk] = useState(false);

  const { data: earnings } = useQuery({
    queryKey: ["earnings"],
    queryFn: async () => (await fetch("/api/me/earnings")).json(),
  });
  const { data: history } = useQuery({
    queryKey: ["withdrawals"],
    queryFn: async () => (await fetch("/api/withdrawals")).json(),
  });

  const submit = useMutation({
    mutationFn: async () => {
      setErr(null);
      const cents = Math.round(parseFloat(amount) * 100);
      const r = await fetch("/api/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountCents: cents,
          payoutMethod: method,
          payoutDetails: details,
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Failed");
    },
    onSuccess: () => {
      setOk(true);
      setAmount("");
      setDetails("");
      qc.invalidateQueries({ queryKey: ["earnings"] });
      qc.invalidateQueries({ queryKey: ["withdrawals"] });
    },
    onError: (e) => setErr(e.message),
  });

  const balance = earnings?.profile?.availableBalanceCents || 0;

  return (
    <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
      <View
        style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
      >
        <StatusBar style="dark" />
        <ScreenHeader title="Withdrawals" />
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
          <View
            style={{
              borderWidth: 1,
              borderColor: "#E5E7EB",
              borderRadius: 12,
              padding: 16,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter_500Medium",
                fontSize: 11,
                color: "#6B7280",
              }}
            >
              Available balance
            </Text>
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 28,
                color: "#111827",
                letterSpacing: -0.4,
                marginTop: 4,
              }}
            >
              ${(balance / 100).toFixed(2)}
            </Text>

            <View style={{ marginTop: 14, gap: 10 }}>
              <View>
                <Text style={lbl}>Amount (USD)</Text>
                <TextInput
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="decimal-pad"
                  style={inputStyle}
                  placeholder="5.00"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
              <View>
                <Text style={lbl}>Payout method</Text>
                <View style={{ flexDirection: "row", gap: 6 }}>
                  {["upi", "paypal", "bank"].map((m) => (
                    <TouchableOpacity
                      key={m}
                      onPress={() => setMethod(m)}
                      style={{
                        flex: 1,
                        paddingVertical: 10,
                        borderRadius: 8,
                        alignItems: "center",
                        borderWidth: 1,
                        borderColor: method === m ? "#2563EB" : "#E5E7EB",
                        backgroundColor: method === m ? "#EFF6FF" : "#FFFFFF",
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: "Inter_500Medium",
                          fontSize: 12,
                          color: method === m ? "#2563EB" : "#374151",
                        }}
                      >
                        {m.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View>
                <Text style={lbl}>Payout details</Text>
                <TextInput
                  value={details}
                  onChangeText={setDetails}
                  style={inputStyle}
                  placeholder={
                    method === "upi"
                      ? "name@upi"
                      : method === "paypal"
                        ? "email@example.com"
                        : "Account / IFSC / Name"
                  }
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            {err && (
              <Text style={{ color: "#EF4444", fontSize: 12, marginTop: 8 }}>
                {err}
              </Text>
            )}
            {ok && (
              <Text style={{ color: "#15803D", fontSize: 12, marginTop: 8 }}>
                Requested! We'll process it shortly.
              </Text>
            )}

            <TouchableOpacity
              onPress={() => submit.mutate()}
              disabled={!amount || !details || submit.isPending}
              style={{
                marginTop: 14,
                backgroundColor: amount && details ? "#2563EB" : "#E5E7EB",
                paddingVertical: 12,
                borderRadius: 8,
                alignItems: "center",
              }}
            >
              {submit.isPending ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text
                  style={{
                    color: amount && details ? "#FFFFFF" : "#9CA3AF",
                    fontFamily: "Inter_500Medium",
                    fontSize: 14,
                  }}
                >
                  Request withdrawal
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 14,
              color: "#111827",
              marginTop: 24,
              marginBottom: 8,
            }}
          >
            History
          </Text>
          {!history?.withdrawals?.length ? (
            <Text style={{ color: "#6B7280", fontSize: 12 }}>
              No withdrawals yet.
            </Text>
          ) : (
            <View style={{ gap: 8 }}>
              {history.withdrawals.map((w) => (
                <View
                  key={w.id}
                  style={{
                    borderWidth: 1,
                    borderColor: "#E5E7EB",
                    borderRadius: 12,
                    padding: 12,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <View>
                    <Text
                      style={{
                        fontFamily: "Inter_600SemiBold",
                        fontSize: 13,
                        color: "#111827",
                      }}
                    >
                      ${(w.amount_cents / 100).toFixed(2)} · {w.payout_method}
                    </Text>
                    <Text
                      style={{
                        fontFamily: "Inter_400Regular",
                        fontSize: 11,
                        color: "#6B7280",
                      }}
                    >
                      {new Date(w.created_at).toLocaleDateString()}
                    </Text>
                  </View>
                  <Pill
                    variant="status"
                    dotColor={
                      w.status === "paid"
                        ? "#10B981"
                        : w.status === "rejected"
                          ? "#EF4444"
                          : "#F59E0B"
                    }
                  >
                    {w.status}
                  </Pill>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </KeyboardAvoidingAnimatedView>
  );
}

const lbl = {
  fontFamily: "Inter_500Medium",
  fontSize: 11,
  color: "#6B7280",
  marginBottom: 4,
};
const inputStyle = {
  borderWidth: 1,
  borderColor: "#E5E7EB",
  borderRadius: 8,
  paddingHorizontal: 12,
  paddingVertical: 10,
  fontFamily: "Inter_400Regular",
  fontSize: 14,
  color: "#111827",
};
