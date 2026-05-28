import { useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { CheckCheck } from "lucide-react-native";
import ScreenHeader from "@/components/ScreenHeader";
import Pill from "@/components/Pill";

const LABELS = {
  paper_approved: "Your paper was approved",
  paper_rejected: "Your paper was rejected",
  first_view: "First view on your paper",
  new_comment: "New comment on your paper",
  new_paper_in_course: "New paper in a course you follow",
  request_fulfilled: "Your paper request was fulfilled",
  referral_used: "Someone used your referral code",
  withdrawal_update: "Withdrawal update",
};

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => (await fetch("/api/notifications")).json(),
  });
  const markAll = useMutation({
    mutationFn: async () => {
      await fetch("/api/notifications/mark-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
  useEffect(() => {
    if (data?.unreadCount > 0) markAll.mutate(); /* eslint-disable-next-line */
  }, [data?.unreadCount]);
  const notifs = data?.notifications || [];

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <ScreenHeader title="Notifications" />
      {isLoading ? (
        <ActivityIndicator color="#2563EB" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={notifs}
          keyExtractor={(n) => String(n.id)}
          contentContainerStyle={{ padding: 20, gap: 8, paddingBottom: 100 }}
          ListEmptyComponent={
            <View style={{ alignItems: "center", padding: 40 }}>
              <CheckCheck size={28} color="#9CA3AF" />
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 14,
                  color: "#111827",
                  marginTop: 8,
                }}
              >
                All caught up
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() =>
                item.payload?.paperId &&
                router.push(`/paper/${item.payload.paperId}`)
              }
              style={{
                borderWidth: 1,
                borderColor: "#E5E7EB",
                borderRadius: 12,
                padding: 14,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontFamily: "Inter_500Medium",
                      fontSize: 13,
                      color: "#111827",
                    }}
                  >
                    {LABELS[item.type] || item.type}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter_400Regular",
                      fontSize: 11,
                      color: "#6B7280",
                      marginTop: 2,
                    }}
                  >
                    {new Date(item.created_at).toLocaleString()}
                  </Text>
                </View>
                {!item.read_status && (
                  <Pill variant="status" dotColor="#2563EB">
                    New
                  </Pill>
                )}
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}
