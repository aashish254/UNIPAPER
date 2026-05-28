import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { Bookmark, Flag, Play, Lock, Eye, Crown } from "lucide-react-native";
import ScreenHeader from "@/components/ScreenHeader";
import Pill from "@/components/Pill";
import useUser from "@/utils/auth/useUser";
import { useAuth } from "@/utils/auth/useAuth";

export default function PaperDetailScreen() {
  const { id } = useLocalSearchParams();
  const paperId = parseInt(id, 10);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: user } = useUser();
  const { signIn } = useAuth();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["paper", paperId],
    queryFn: async () => (await fetch(`/api/papers/${paperId}`)).json(),
  });
  const { data: premiumData } = useQuery({
    queryKey: ["premium-status"],
    queryFn: async () => (await fetch("/api/me/premium-status")).json(),
    enabled: !!user,
  });

  const bookmark = useMutation({
    mutationFn: async () => {
      if (data?.bookmarked)
        await fetch(`/api/bookmarks?paperId=${paperId}`, { method: "DELETE" });
      else
        await fetch("/api/bookmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paperId }),
        });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["paper", paperId] }),
  });

  const paper = data?.paper;

  if (isLoading || !paper) {
    return (
      <View
        style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
      >
        <ScreenHeader title="Paper" />
        <ActivityIndicator color="#2563EB" style={{ marginTop: 40 }} />
      </View>
    );
  }

  const title =
    paper.title ||
    `${paper.course_code} · ${paper.exam_type_name} · ${paper.year}`;
  const isApproved = paper.status === "approved";

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <ScreenHeader
        title="Paper"
        right={
          user ? (
            <View style={{ flexDirection: "row", gap: 6 }}>
              <TouchableOpacity
                onPress={() => bookmark.mutate()}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: data.bookmarked ? "#EFF6FF" : "#FFFFFF",
                }}
              >
                <Bookmark
                  size={15}
                  color={data.bookmarked ? "#2563EB" : "#6B7280"}
                  fill={data.bookmarked ? "#2563EB" : "none"}
                />
              </TouchableOpacity>
            </View>
          ) : null
        }
      />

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
            {paper.university_name}
          </Text>
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 18,
              color: "#111827",
              letterSpacing: -0.3,
              marginTop: 4,
            }}
          >
            {title}
          </Text>
          {paper.notes && (
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 12,
                color: "#6B7280",
                marginTop: 8,
                lineHeight: 18,
              }}
            >
              {paper.notes}
            </Text>
          )}

          <View
            style={{
              flexDirection: "row",
              gap: 6,
              flexWrap: "wrap",
              marginTop: 12,
            }}
          >
            <Pill>{paper.year}</Pill>
            <Pill>Sem {paper.semester}</Pill>
            <Pill>{paper.exam_type_name}</Pill>
            <Pill>
              <Eye size={11} color="#374151" /> {paper.view_count || 0}
            </Pill>
            {paper.status === "pending_review" && (
              <Pill variant="status" dotColor="#F59E0B">
                Pending review
              </Pill>
            )}
            {isApproved && (
              <Pill variant="status" dotColor="#10B981">
                Approved
              </Pill>
            )}
            {paper.status === "rejected" && (
              <Pill variant="status" dotColor="#EF4444">
                Rejected
              </Pill>
            )}
          </View>

          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontSize: 11,
              color: "#6B7280",
              marginTop: 12,
            }}
          >
            by {paper.uploader_name || "Student"}
          </Text>
        </View>

        <View style={{ marginTop: 16 }}>
          {!user ? (
            <View
              style={{
                backgroundColor: "#F9FAFB",
                borderWidth: 1,
                borderColor: "#E5E7EB",
                borderRadius: 12,
                padding: 16,
              }}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
              >
                <Lock size={14} color="#111827" />
                <Text
                  style={{
                    fontFamily: "Inter_600SemiBold",
                    fontSize: 14,
                    color: "#111827",
                  }}
                >
                  Sign in to view
                </Text>
              </View>
              <TouchableOpacity
                onPress={signIn}
                style={{
                  marginTop: 12,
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
                  Sign in
                </Text>
              </TouchableOpacity>
            </View>
          ) : !isApproved ? (
            <View
              style={{
                backgroundColor: "#F9FAFB",
                borderWidth: 1,
                borderColor: "#E5E7EB",
                borderRadius: 12,
                padding: 16,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter_500Medium",
                  fontSize: 13,
                  color: "#374151",
                }}
              >
                {paper.status === "pending_review"
                  ? "Awaiting peer review"
                  : "Not available"}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 12,
                  color: "#6B7280",
                  marginTop: 4,
                }}
              >
                {paper.status === "pending_review"
                  ? `${paper.approval_votes_count || 0}/3 approves so far`
                  : ""}
              </Text>
            </View>
          ) : (
            <View style={{ gap: 8 }}>
              <TouchableOpacity
                onPress={() => router.push(`/paper/${paperId}/view`)}
                style={{
                  backgroundColor: "#2563EB",
                  paddingVertical: 14,
                  borderRadius: 10,
                  alignItems: "center",
                  flexDirection: "row",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <Play size={15} color="#FFFFFF" />
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontFamily: "Inter_500Medium",
                    fontSize: 14,
                  }}
                >
                  {premiumData?.isPremium ? "Open paper" : "Watch ad to unlock"}
                </Text>
              </TouchableOpacity>
              {!premiumData?.isPremium && (
                <TouchableOpacity
                  onPress={() => router.push("/premium")}
                  style={{
                    paddingVertical: 10,
                    alignItems: "center",
                    flexDirection: "row",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <Crown size={13} color="#2563EB" />
                  <Text
                    style={{
                      color: "#2563EB",
                      fontFamily: "Inter_500Medium",
                      fontSize: 13,
                    }}
                  >
                    Skip ads with Premium
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
