import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { ThumbsUp, ThumbsDown, Eye } from "lucide-react-native";
import ScreenHeader from "@/components/ScreenHeader";
import Pill from "@/components/Pill";

export default function ReviewQueueScreen() {
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["review-queue"],
    queryFn: async () => (await fetch("/api/review-queue")).json(),
  });
  const papers = data?.papers || [];

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <ScreenHeader
        title="Review queue"
        subtitle="Papers from your university"
      />
      {isLoading ? (
        <ActivityIndicator color="#2563EB" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 20, gap: 10, paddingBottom: 100 }}
        >
          {data?.message && (
            <View
              style={{
                backgroundColor: "#EFF6FF",
                borderColor: "#DBEAFE",
                borderWidth: 1,
                borderRadius: 8,
                padding: 10,
              }}
            >
              <Text style={{ color: "#1E40AF", fontSize: 12 }}>
                {data.message}
              </Text>
            </View>
          )}
          {papers.length === 0 ? (
            <View style={{ padding: 40, alignItems: "center" }}>
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 14,
                  color: "#111827",
                }}
              >
                Nothing to review
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 12,
                  color: "#6B7280",
                  marginTop: 4,
                }}
              >
                Check back soon!
              </Text>
            </View>
          ) : (
            papers.map((p) => (
              <ReviewCard
                key={p.id}
                paper={p}
                onVote={() =>
                  qc.invalidateQueries({ queryKey: ["review-queue"] })
                }
              />
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

function ReviewCard({ paper, onVote }) {
  const [err, setErr] = useState(null);
  const vote = useMutation({
    mutationFn: async (v) => {
      const r = await fetch(`/api/papers/${paper.id}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vote: v }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Failed");
    },
    onSuccess: onVote,
    onError: (e) => setErr(e.message),
  });

  return (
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
        {paper.title ||
          `${paper.course_code} · ${paper.exam_type_name} · ${paper.year}`}
      </Text>
      <Text
        style={{
          fontFamily: "Inter_400Regular",
          fontSize: 11,
          color: "#6B7280",
          marginTop: 2,
        }}
      >
        by {paper.uploader_name || "Student"}
      </Text>
      <View
        style={{
          flexDirection: "row",
          gap: 6,
          marginTop: 10,
          flexWrap: "wrap",
        }}
      >
        <Pill>{paper.course_code}</Pill>
        <Pill>{paper.year}</Pill>
        <Pill>Sem {paper.semester}</Pill>
        <Pill variant="status" dotColor="#10B981">
          {paper.approval_votes_count || 0}/3
        </Pill>
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
        <TouchableOpacity
          onPress={() => Linking.openURL(paper.file_url)}
          style={{
            flex: 1,
            paddingVertical: 10,
            borderRadius: 8,
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#E5E7EB",
            flexDirection: "row",
            justifyContent: "center",
            gap: 6,
          }}
        >
          <Eye size={13} color="#374151" />
          <Text
            style={{
              color: "#374151",
              fontFamily: "Inter_500Medium",
              fontSize: 12,
            }}
          >
            Preview
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => vote.mutate("reject")}
          disabled={vote.isPending}
          style={{
            flex: 1,
            paddingVertical: 10,
            borderRadius: 8,
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#E5E7EB",
            flexDirection: "row",
            justifyContent: "center",
            gap: 6,
          }}
        >
          <ThumbsDown size={13} color="#374151" />
          <Text
            style={{
              color: "#374151",
              fontFamily: "Inter_500Medium",
              fontSize: 12,
            }}
          >
            Reject
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => vote.mutate("approve")}
          disabled={vote.isPending}
          style={{
            flex: 1,
            paddingVertical: 10,
            borderRadius: 8,
            alignItems: "center",
            backgroundColor: "#2563EB",
            flexDirection: "row",
            justifyContent: "center",
            gap: 6,
          }}
        >
          <ThumbsUp size={13} color="#FFFFFF" />
          <Text
            style={{
              color: "#FFFFFF",
              fontFamily: "Inter_500Medium",
              fontSize: 12,
            }}
          >
            Approve
          </Text>
        </TouchableOpacity>
      </View>
      {err && (
        <Text style={{ color: "#EF4444", fontSize: 11, marginTop: 8 }}>
          {err}
        </Text>
      )}
    </View>
  );
}
