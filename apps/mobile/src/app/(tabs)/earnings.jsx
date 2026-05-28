import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Wallet, FileText, Eye, Award, ArrowRight } from "lucide-react-native";
import useUser from "@/utils/auth/useUser";
import Pill from "@/components/Pill";

export default function EarningsTab() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: user } = useUser();

  const { data, isLoading } = useQuery({
    queryKey: ["earnings"],
    queryFn: async () => (await fetch("/api/me/earnings")).json(),
    enabled: !!user,
  });

  if (!user) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#FFFFFF",
          paddingTop: insets.top,
          padding: 24,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 18,
            color: "#111827",
          }}
        >
          Sign in to view earnings
        </Text>
      </View>
    );
  }

  const profile = data?.profile;
  const stats = data?.stats;
  const topPapers = data?.topPapers || [];

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 }}>
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 24,
            color: "#111827",
            letterSpacing: -0.5,
          }}
        >
          Earnings
        </Text>
        <Text
          style={{
            fontFamily: "Inter_400Regular",
            fontSize: 12,
            color: "#6B7280",
            marginTop: 2,
          }}
        >
          40% of every ad view goes to you.
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        {isLoading || !profile ? (
          <ActivityIndicator color="#2563EB" />
        ) : (
          <>
            <View
              style={{
                backgroundColor: "#FFFFFF",
                borderWidth: 1,
                borderColor: "#E5E7EB",
                borderRadius: 12,
                padding: 20,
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
                  fontSize: 32,
                  color: "#111827",
                  letterSpacing: -0.5,
                  marginTop: 4,
                }}
              >
                ${(profile.availableBalanceCents / 100).toFixed(2)}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 11,
                  color: "#6B7280",
                  marginTop: 2,
                }}
              >
                Lifetime: ${(profile.totalEarningsCents / 100).toFixed(2)}
              </Text>
              <TouchableOpacity
                onPress={() => router.push("/withdrawals")}
                style={{
                  marginTop: 14,
                  backgroundColor: "#2563EB",
                  paddingVertical: 12,
                  borderRadius: 8,
                  alignItems: "center",
                  flexDirection: "row",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <Wallet size={14} color="#FFFFFF" />
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontFamily: "Inter_500Medium",
                    fontSize: 14,
                  }}
                >
                  Withdraw
                </Text>
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
              <StatCard
                icon={FileText}
                label="Approved"
                value={stats.approved_papers}
              />
              <StatCard icon={Eye} label="Views" value={stats.total_views} />
              <StatCard
                icon={Award}
                label="Rep"
                value={profile.reputationScore}
              />
            </View>

            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 15,
                color: "#111827",
                marginTop: 24,
                marginBottom: 10,
              }}
            >
              Top-earning papers
            </Text>
            {topPapers.length === 0 ? (
              <View
                style={{
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  borderRadius: 12,
                  padding: 24,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter_400Regular",
                    fontSize: 12,
                    color: "#6B7280",
                  }}
                >
                  Upload papers and watch them earn.
                </Text>
              </View>
            ) : (
              <View style={{ gap: 8 }}>
                {topPapers.map((p) => (
                  <TouchableOpacity
                    key={p.id}
                    onPress={() => router.push(`/paper/${p.id}`)}
                    style={{
                      borderWidth: 1,
                      borderColor: "#E5E7EB",
                      borderRadius: 12,
                      padding: 14,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <View style={{ flex: 1, marginRight: 10 }}>
                      <Text
                        numberOfLines={1}
                        style={{
                          fontFamily: "Inter_600SemiBold",
                          fontSize: 13,
                          color: "#111827",
                        }}
                      >
                        {p.title ||
                          `${p.course_code} · ${p.exam_type_name} · ${p.year}`}
                      </Text>
                      <Text
                        style={{
                          fontFamily: "Inter_400Regular",
                          fontSize: 11,
                          color: "#6B7280",
                          marginTop: 2,
                        }}
                      >
                        {p.view_count} views
                      </Text>
                    </View>
                    <Text
                      style={{
                        fontFamily: "Inter_600SemiBold",
                        fontSize: 14,
                        color: "#111827",
                      }}
                    >
                      ${(p.uploader_earnings_cents / 100).toFixed(2)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <View
      style={{
        flex: 1,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 12,
        padding: 14,
      }}
    >
      <Icon size={14} color="#9CA3AF" />
      <Text
        style={{
          fontFamily: "Inter_600SemiBold",
          fontSize: 18,
          color: "#111827",
          marginTop: 8,
        }}
      >
        {value}
      </Text>
      <Text
        style={{
          fontFamily: "Inter_500Medium",
          fontSize: 10,
          color: "#6B7280",
          marginTop: 2,
        }}
      >
        {label}
      </Text>
    </View>
  );
}
