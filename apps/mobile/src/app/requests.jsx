import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Megaphone, Coins } from "lucide-react-native";
import ScreenHeader from "@/components/ScreenHeader";
import Pill from "@/components/Pill";

export default function RequestsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data, isLoading } = useQuery({
    queryKey: ["paper-requests"],
    queryFn: async () =>
      (await fetch("/api/paper-requests?status=open")).json(),
  });
  const requests = data?.requests || [];

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <ScreenHeader
        title="Paper requests"
        subtitle="Bounties from your peers"
      />
      {isLoading ? (
        <ActivityIndicator color="#2563EB" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(r) => String(r.id)}
          contentContainerStyle={{ padding: 20, gap: 10, paddingBottom: 100 }}
          ListEmptyComponent={
            <View style={{ alignItems: "center", padding: 40 }}>
              <Megaphone size={28} color="#9CA3AF" />
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 14,
                  color: "#111827",
                  marginTop: 8,
                }}
              >
                No open requests
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View
              style={{
                borderWidth: 1,
                borderColor: "#E5E7EB",
                borderRadius: 12,
                padding: 14,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 13,
                  color: "#111827",
                }}
              >
                {item.course_code} · {item.course_name}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 11,
                  color: "#6B7280",
                  marginTop: 2,
                }}
              >
                by {item.requester_name || "Student"}
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  gap: 6,
                  marginTop: 10,
                  flexWrap: "wrap",
                }}
              >
                <Pill>{item.year}</Pill>
                {item.semester && <Pill>Sem {item.semester}</Pill>}
                {item.exam_type_name && <Pill>{item.exam_type_name}</Pill>}
                {item.bounty_credits > 0 && (
                  <Pill variant="status" dotColor="#F59E0B">
                    <Coins size={11} color="#374151" /> {item.bounty_credits}
                  </Pill>
                )}
              </View>
              <TouchableOpacity
                onPress={() => router.push("/(tabs)/upload")}
                style={{
                  marginTop: 12,
                  backgroundColor: "#EFF6FF",
                  paddingVertical: 10,
                  borderRadius: 8,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: "#2563EB",
                    fontFamily: "Inter_500Medium",
                    fontSize: 13,
                  }}
                >
                  Fulfill this request
                </Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}
