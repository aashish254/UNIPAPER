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

export default function ProgramScreen() {
  const { programId } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pid = parseInt(programId, 10);

  const { data: progData } = useQuery({
    queryKey: ["prog", pid],
    queryFn: async () => (await fetch(`/api/programs/${pid}`)).json(),
  });
  const { data: courseData, isLoading } = useQuery({
    queryKey: ["courses", pid],
    queryFn: async () => (await fetch(`/api/programs/${pid}/courses`)).json(),
  });
  const program = progData?.program;
  const courses = courseData?.courses || [];

  const grouped = {};
  for (const c of courses) {
    const sem = c.semester_number || 0;
    if (!grouped[sem]) grouped[sem] = [];
    grouped[sem].push(c);
  }
  const entries = Object.entries(grouped).sort(
    ([a], [b]) => parseInt(a, 10) - parseInt(b, 10),
  );

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <ScreenHeader
        title={program?.name || "Program"}
        subtitle={`${program?.degree_type || ""} · ${program?.duration_years || 4} years`}
      />
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        {isLoading ? (
          <ActivityIndicator color="#2563EB" />
        ) : entries.length === 0 ? (
          <View style={{ padding: 40, alignItems: "center" }}>
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 14,
                color: "#111827",
              }}
            >
              No courses yet
            </Text>
          </View>
        ) : (
          entries.map(([sem, list]) => (
            <View key={sem} style={{ marginBottom: 18 }}>
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 13,
                  color: "#111827",
                  marginBottom: 8,
                }}
              >
                Semester {sem}
              </Text>
              <View style={{ gap: 8 }}>
                {list.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => router.push(`/c/${c.id}`)}
                    style={{
                      borderWidth: 1,
                      borderColor: "#E5E7EB",
                      borderRadius: 12,
                      padding: 12,
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontFamily: "Inter_500Medium",
                          fontSize: 11,
                          color: "#6B7280",
                        }}
                      >
                        {c.code}
                      </Text>
                      <Text
                        style={{
                          fontFamily: "Inter_600SemiBold",
                          fontSize: 13,
                          color: "#111827",
                          marginTop: 2,
                        }}
                      >
                        {c.name}
                      </Text>
                    </View>
                    <Pill>{c.paper_count || 0}</Pill>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
