import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { Award } from "lucide-react-native";
import ScreenHeader from "@/components/ScreenHeader";
import Pill from "@/components/Pill";

export default function PublicProfile() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data, isLoading } = useQuery({
    queryKey: ["public-profile", id],
    queryFn: async () =>
      (await fetch(`/api/users/${encodeURIComponent(id)}`)).json(),
  });
  const profile = data?.profile;
  const papers = data?.papers || [];

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <ScreenHeader title={profile?.display_name || "Profile"} />
      {isLoading || !profile ? (
        <ActivityIndicator color="#2563EB" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 100 }}
        >
          <View
            style={{
              borderWidth: 1,
              borderColor: "#E5E7EB",
              borderRadius: 12,
              padding: 16,
              flexDirection: "row",
              gap: 12,
            }}
          >
            <View
              style={{
                width: 50,
                height: 50,
                borderRadius: 25,
                backgroundColor: "#F3F4F6",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 18,
                  color: "#374151",
                }}
              >
                {(profile.display_name || "S").slice(0, 1).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 17,
                  color: "#111827",
                }}
              >
                {profile.display_name || "Student"}
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  gap: 6,
                  marginTop: 8,
                  flexWrap: "wrap",
                }}
              >
                <Pill>
                  <Award size={11} color="#374151" />{" "}
                  {profile.badge_level.replace("_", " ")}
                </Pill>
                <Pill>Rep {profile.reputation_score}</Pill>
                <Pill>{data.approvedCount} papers</Pill>
              </View>
            </View>
          </View>

          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 14,
              color: "#111827",
            }}
          >
            Uploaded papers
          </Text>
          {papers.length === 0 ? (
            <Text style={{ color: "#6B7280", fontSize: 12 }}>
              No approved papers yet.
            </Text>
          ) : (
            papers.map((p) => (
              <TouchableOpacity
                key={p.id}
                onPress={() => router.push(`/paper/${p.id}`)}
                style={{
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  borderRadius: 12,
                  padding: 12,
                }}
              >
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
                <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
                  <Pill>{p.year}</Pill>
                  <Pill>{p.exam_type_name}</Pill>
                  <Pill>{p.view_count || 0} views</Pill>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}
