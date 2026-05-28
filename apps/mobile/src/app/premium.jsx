import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { Crown, Zap, ShieldCheck, Sparkles, Check } from "lucide-react-native";
import ScreenHeader from "@/components/ScreenHeader";
import Pill from "@/components/Pill";

export default function PremiumScreen() {
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const [activated, setActivated] = useState(false);
  const { data: status } = useQuery({
    queryKey: ["premium-status"],
    queryFn: async () => (await fetch("/api/me/premium-status")).json(),
  });

  const activate = useMutation({
    mutationFn: async () => {
      await fetch("/api/premium/activate", { method: "POST" });
    },
    onSuccess: () => {
      setActivated(true);
      qc.invalidateQueries({ queryKey: ["premium-status"] });
    },
  });

  const features = [
    {
      icon: Zap,
      title: "Instant access",
      desc: "Skip ads on every paper view.",
    },
    {
      icon: ShieldCheck,
      title: "Priority review",
      desc: "Your uploads jump the queue.",
    },
    {
      icon: Sparkles,
      title: "Better OCR",
      desc: "Higher-accuracy auto-tagging.",
    },
  ];

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <ScreenHeader title="Premium" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        <View style={{ alignItems: "center", paddingVertical: 16 }}>
          <View
            style={{
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: "#EFF6FF",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Crown size={28} color="#2563EB" />
          </View>
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 22,
              color: "#111827",
              letterSpacing: -0.3,
              marginTop: 12,
            }}
          >
            Skip the ads
          </Text>
          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontSize: 13,
              color: "#6B7280",
              marginTop: 4,
              textAlign: "center",
            }}
          >
            For students cramming before the exam.
          </Text>
        </View>

        <View style={{ gap: 10 }}>
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <View
                key={i}
                style={{
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  borderRadius: 12,
                  padding: 14,
                  flexDirection: "row",
                  gap: 10,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    backgroundColor: "#EFF6FF",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon size={16} color="#2563EB" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontFamily: "Inter_600SemiBold",
                      fontSize: 14,
                      color: "#111827",
                    }}
                  >
                    {f.title}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter_400Regular",
                      fontSize: 12,
                      color: "#6B7280",
                      marginTop: 2,
                    }}
                  >
                    {f.desc}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <View
          style={{
            marginTop: 24,
            borderWidth: 1,
            borderColor: "#E5E7EB",
            borderRadius: 12,
            padding: 18,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter_500Medium",
              fontSize: 11,
              color: "#6B7280",
              textAlign: "center",
            }}
          >
            30-day pass
          </Text>
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 32,
              color: "#111827",
              letterSpacing: -0.5,
              textAlign: "center",
              marginTop: 4,
            }}
          >
            $4.99
          </Text>
          {status?.isPremium ? (
            <View
              style={{
                marginTop: 14,
                backgroundColor: "#F0FDF4",
                borderColor: "#BBF7D0",
                borderWidth: 1,
                borderRadius: 8,
                padding: 10,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <Check size={14} color="#15803D" />
              <Text
                style={{
                  color: "#15803D",
                  fontFamily: "Inter_500Medium",
                  fontSize: 12,
                }}
              >
                Premium until {new Date(status.expiresAt).toLocaleDateString()}
              </Text>
            </View>
          ) : activated ? (
            <Text
              style={{ color: "#15803D", textAlign: "center", marginTop: 14 }}
            >
              Activated!
            </Text>
          ) : (
            <TouchableOpacity
              onPress={() => activate.mutate()}
              disabled={activate.isPending}
              style={{
                marginTop: 16,
                backgroundColor: "#2563EB",
                paddingVertical: 12,
                borderRadius: 8,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  color: "#FFFFFF",
                  fontFamily: "Inter_500Medium",
                  fontSize: 14,
                }}
              >
                {activate.isPending ? "Activating…" : "Subscribe"}
              </Text>
            </TouchableOpacity>
          )}
          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontSize: 10,
              color: "#9CA3AF",
              textAlign: "center",
              marginTop: 8,
            }}
          >
            v1: 30-day pass activates instantly. Real payments coming soon.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
