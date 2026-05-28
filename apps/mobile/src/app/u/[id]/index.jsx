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
import ScreenHeader from "@/components/ScreenHeader";
import Pill from "@/components/Pill";

export default function UniversityScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const uniId = parseInt(id, 10);

  const { data: uniData } = useQuery({
    queryKey: ["uni", uniId],
    queryFn: async () => (await fetch(`/api/universities/${uniId}`)).json(),
  });
  const { data: progData, isLoading } = useQuery({
    queryKey: ["programs", uniId],
    queryFn: async () =>
      (await fetch(`/api/universities/${uniId}/programs`)).json(),
  });
  const u = uniData?.university;
  const programs = progData?.programs || [];

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <ScreenHeader
        title={u?.name || "University"}
        subtitle={[u?.city, u?.country].filter(Boolean).join(", ")}
      />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 10 }}>
        {isLoading ? (
          <ActivityIndicator color="#2563EB" />
        ) : programs.length === 0 ? (
          <View style={{ padding: 40, alignItems: "center" }}>
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 14,
                color: "#111827",
              }}
            >
              No programs yet
            </Text>
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 12,
                color: "#6B7280",
                marginTop: 4,
              }}
            >
              Add the first program from the web app.
            </Text>
          </View>
        ) : (
          programs.map((p) => (
            <TouchableOpacity
              key={p.id}
              onPress={() => router.push(`/u/${uniId}/p/${p.id}`)}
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
                  fontSize: 14,
                  color: "#111827",
                }}
              >
                {p.name}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 11,
                  color: "#6B7280",
                  marginTop: 2,
                }}
              >
                {p.degree_type || ""} · {p.duration_years || 4} years
              </Text>
              <View style={{ flexDirection: "row", gap: 6, marginTop: 10 }}>
                <Pill>{p.course_count || 0} courses</Pill>
                <Pill>{p.paper_count || 0} papers</Pill>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}
