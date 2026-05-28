import { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import ScreenHeader from "@/components/ScreenHeader";
import Pill from "@/components/Pill";

export default function LeaderboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [period, setPeriod] = useState("all");
  const { data, isLoading } = useQuery({
    queryKey: ["leaderboard", period],
    queryFn: async () =>
      (await fetch(`/api/leaderboard?period=${period}`)).json(),
  });
  const rows = data?.leaderboard || [];

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <ScreenHeader title="Leaderboard" />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{
          flexGrow: 0,
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
        }}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 18 }}
      >
        {["all", "month", "week"].map((p) => (
          <TouchableOpacity
            key={p}
            onPress={() => setPeriod(p)}
            style={{
              paddingBottom: 12,
              marginBottom: -1,
              borderBottomWidth: 2,
              borderBottomColor: period === p ? "#2563EB" : "transparent",
            }}
          >
            <Text
              style={{
                fontFamily:
                  period === p ? "Inter_500Medium" : "Inter_400Regular",
                fontSize: 13,
                color: period === p ? "#111827" : "#6B7280",
              }}
            >
              {p === "all" ? "All-time" : `This ${p}`}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {isLoading ? (
        <ActivityIndicator color="#2563EB" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(u) => String(u.user_id)}
          contentContainerStyle={{ padding: 20, gap: 8, paddingBottom: 100 }}
          ListEmptyComponent={
            <Text
              style={{ textAlign: "center", color: "#6B7280", marginTop: 40 }}
            >
              No data for this period yet.
            </Text>
          }
          renderItem={({ item, index }) => (
            <TouchableOpacity
              onPress={() => router.push(`/profile/${item.user_id}`)}
              style={{
                borderWidth: 1,
                borderColor: "#E5E7EB",
                borderRadius: 12,
                padding: 12,
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
              }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: index < 3 ? "#EFF6FF" : "#F3F4F6",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter_600SemiBold",
                    fontSize: 11,
                    color: index < 3 ? "#2563EB" : "#6B7280",
                  }}
                >
                  #{index + 1}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontFamily: "Inter_600SemiBold",
                    fontSize: 13,
                    color: "#111827",
                  }}
                >
                  {item.display_name || "Student"}
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter_400Regular",
                    fontSize: 11,
                    color: "#6B7280",
                    marginTop: 1,
                  }}
                >
                  {item.badge_level.replace("_", " ")}
                </Text>
              </View>
              <View style={{ flexDirection: "row", gap: 6 }}>
                <Pill>{item.paper_count} papers</Pill>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}
