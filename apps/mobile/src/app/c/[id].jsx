import { useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { Eye, Bell, BellPlus, Upload as UploadIcon } from "lucide-react-native";
import ScreenHeader from "@/components/ScreenHeader";
import Pill from "@/components/Pill";
import useUser from "@/utils/auth/useUser";

export default function CourseScreen() {
  const { id } = useLocalSearchParams();
  const courseId = parseInt(id, 10);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: user } = useUser();
  const qc = useQueryClient();
  const [tab, setTab] = useState("all");

  const { data: courseData } = useQuery({
    queryKey: ["course", courseId],
    queryFn: async () => (await fetch(`/api/courses/${courseId}`)).json(),
  });
  const { data: examTypesData } = useQuery({
    queryKey: ["examTypes"],
    queryFn: async () => (await fetch("/api/exam-types")).json(),
  });
  const { data: papersData, isLoading } = useQuery({
    queryKey: ["papers", courseId],
    queryFn: async () =>
      (await fetch(`/api/papers?courseId=${courseId}&limit=200`)).json(),
  });
  const { data: subs } = useQuery({
    queryKey: ["subscriptions"],
    queryFn: async () => (await fetch("/api/subscriptions")).json(),
    enabled: !!user,
  });

  const course = courseData?.course;
  const exams = examTypesData?.examTypes || [];
  const papers = papersData?.papers || [];
  const subscribed = useMemo(
    () => (subs?.subscriptions || []).some((s) => s.course_id === courseId),
    [subs, courseId],
  );

  const subMutation = useMutation({
    mutationFn: async () => {
      if (subscribed) {
        await fetch(`/api/subscriptions?courseId=${courseId}`, {
          method: "DELETE",
        });
      } else {
        await fetch("/api/subscriptions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId }),
        });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["subscriptions"] }),
  });

  const filtered =
    tab === "all"
      ? papers
      : papers.filter((p) => p.exam_type_id === parseInt(tab, 10));

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <ScreenHeader
        title={course?.code || "Course"}
        subtitle={course?.name}
        right={
          user ? (
            <TouchableOpacity
              onPress={() => subMutation.mutate()}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 8,
                backgroundColor: subscribed ? "#EFF6FF" : "#FFFFFF",
                borderWidth: 1,
                borderColor: subscribed ? "#DBEAFE" : "#E5E7EB",
              }}
            >
              {subscribed ? (
                <Bell size={14} color="#2563EB" />
              ) : (
                <BellPlus size={14} color="#374151" />
              )}
            </TouchableOpacity>
          ) : null
        }
      />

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
        <Tab active={tab === "all"} onPress={() => setTab("all")}>
          All
        </Tab>
        {exams.map((e) => (
          <Tab
            key={e.id}
            active={tab === String(e.id)}
            onPress={() => setTab(String(e.id))}
          >
            {e.name}
          </Tab>
        ))}
      </ScrollView>

      <ScrollView
        contentContainerStyle={{ padding: 20, gap: 10, paddingBottom: 100 }}
      >
        {isLoading ? (
          <ActivityIndicator color="#2563EB" />
        ) : filtered.length === 0 ? (
          <View style={{ padding: 32, alignItems: "center" }}>
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 14,
                color: "#111827",
              }}
            >
              No papers yet
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/upload")}
              style={{
                marginTop: 14,
                backgroundColor: "#2563EB",
                paddingHorizontal: 16,
                paddingVertical: 10,
                borderRadius: 8,
                flexDirection: "row",
                gap: 6,
                alignItems: "center",
              }}
            >
              <UploadIcon size={14} color="#FFFFFF" />
              <Text
                style={{
                  color: "#FFFFFF",
                  fontFamily: "Inter_500Medium",
                  fontSize: 13,
                }}
              >
                Upload first
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          filtered.map((p) => (
            <TouchableOpacity
              key={p.id}
              onPress={() => router.push(`/paper/${p.id}`)}
              style={{
                borderWidth: 1,
                borderColor: "#E5E7EB",
                borderRadius: 12,
                padding: 14,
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
                {p.title || `${p.exam_type_name} · ${p.year}`}
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  gap: 6,
                  marginTop: 10,
                  flexWrap: "wrap",
                }}
              >
                <Pill>{p.year}</Pill>
                <Pill>Sem {p.semester}</Pill>
                <Pill>{p.exam_type_name}</Pill>
                <Pill>{p.view_count || 0} views</Pill>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

function Tab({ active, onPress, children }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingBottom: 12,
        marginBottom: -1,
        borderBottomWidth: 2,
        borderBottomColor: active ? "#2563EB" : "transparent",
      }}
    >
      <Text
        style={{
          fontFamily: active ? "Inter_500Medium" : "Inter_400Regular",
          fontSize: 13,
          color: active ? "#111827" : "#6B7280",
        }}
      >
        {children}
      </Text>
    </TouchableOpacity>
  );
}
