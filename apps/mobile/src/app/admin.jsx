import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { Check, X, Shield } from "lucide-react-native";
import ScreenHeader from "@/components/ScreenHeader";
import Pill from "@/components/Pill";

const TAB_TO_ENTITY = {
  universities: "university",
  programs: "program",
  courses: "course",
  papers: "paper",
  reports: "report",
};

export default function AdminScreen() {
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const [tab, setTab] = useState("papers");

  const { data: meData } = useQuery({
    queryKey: ["me-mobile"],
    queryFn: async () => (await fetch("/api/me/profile")).json(),
  });
  const { data, isLoading } = useQuery({
    queryKey: ["admin-queue"],
    queryFn: async () => (await fetch("/api/admin/queue")).json(),
    enabled: !!meData?.isAdmin,
  });

  const action = useMutation({
    mutationFn: async ({ kind, entity, id }) => {
      await fetch(`/api/admin/${kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity, id }),
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-queue"] }),
  });

  const bootstrap = useMutation({
    mutationFn: async () => {
      await fetch("/api/admin/grant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["me-mobile"] }),
  });

  if (!meData?.isAdmin) {
    return (
      <View
        style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
      >
        <ScreenHeader title="Admin" />
        <View style={{ padding: 40, alignItems: "center" }}>
          <Shield size={36} color="#9CA3AF" />
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 16,
              color: "#111827",
              marginTop: 12,
            }}
          >
            Admin access required
          </Text>
          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              color: "#6B7280",
              marginTop: 6,
              textAlign: "center",
            }}
          >
            If you're the first user on this Unipaper instance, tap below to
            bootstrap admin.
          </Text>
          <TouchableOpacity
            onPress={() => bootstrap.mutate()}
            style={{
              marginTop: 16,
              backgroundColor: "#2563EB",
              paddingHorizontal: 16,
              paddingVertical: 10,
              borderRadius: 8,
            }}
          >
            <Text style={{ color: "#FFFFFF", fontFamily: "Inter_500Medium" }}>
              Bootstrap admin
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const tabs = [
    { id: "papers", label: "Papers", items: data?.papers || [] },
    { id: "universities", label: "Unis", items: data?.universities || [] },
    { id: "programs", label: "Programs", items: data?.programs || [] },
    { id: "courses", label: "Courses", items: data?.courses || [] },
    { id: "reports", label: "Reports", items: data?.reports || [] },
  ];

  const active = tabs.find((t) => t.id === tab);
  const entity = TAB_TO_ENTITY[tab];

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <ScreenHeader title="Admin panel" />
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
        {tabs.map((t) => (
          <TouchableOpacity
            key={t.id}
            onPress={() => setTab(t.id)}
            style={{
              paddingBottom: 12,
              marginBottom: -1,
              borderBottomWidth: 2,
              borderBottomColor: tab === t.id ? "#2563EB" : "transparent",
            }}
          >
            <Text
              style={{
                fontFamily:
                  tab === t.id ? "Inter_500Medium" : "Inter_400Regular",
                fontSize: 13,
                color: tab === t.id ? "#111827" : "#6B7280",
              }}
            >
              {t.label} ({t.items.length})
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {isLoading ? (
        <ActivityIndicator color="#2563EB" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 20, gap: 10, paddingBottom: 100 }}
        >
          {active.items.length === 0 ? (
            <Text
              style={{ textAlign: "center", color: "#6B7280", marginTop: 40 }}
            >
              Nothing here.
            </Text>
          ) : (
            active.items.map((item) => {
              let title, subtitle;
              if (tab === "universities") {
                title = item.name;
                subtitle = [item.city, item.country].filter(Boolean).join(", ");
              } else if (tab === "programs") {
                title = item.name;
                subtitle = item.university_name;
              } else if (tab === "courses") {
                title = `${item.code} · ${item.name}`;
                subtitle = `${item.university_name} · ${item.program_name}`;
              } else if (tab === "papers") {
                title =
                  item.title ||
                  `${item.course_code} · ${item.exam_type_name} · ${item.year}`;
                subtitle = `by ${item.uploader_name || "Student"}`;
              } else if (tab === "reports") {
                title = `Report: ${item.reason}`;
                subtitle = item.details || "";
              }
              return (
                <View
                  key={`${tab}-${item.id}`}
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
                    {title}
                  </Text>
                  {subtitle && (
                    <Text
                      style={{
                        fontFamily: "Inter_400Regular",
                        fontSize: 11,
                        color: "#6B7280",
                        marginTop: 2,
                      }}
                    >
                      {subtitle}
                    </Text>
                  )}
                  <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
                    <TouchableOpacity
                      onPress={() =>
                        action.mutate({ kind: "reject", entity, id: item.id })
                      }
                      style={{
                        flex: 1,
                        paddingVertical: 8,
                        borderRadius: 8,
                        borderWidth: 1,
                        borderColor: "#E5E7EB",
                        alignItems: "center",
                        flexDirection: "row",
                        justifyContent: "center",
                        gap: 4,
                      }}
                    >
                      <X size={12} color="#374151" />
                      <Text
                        style={{
                          color: "#374151",
                          fontSize: 12,
                          fontFamily: "Inter_500Medium",
                        }}
                      >
                        Reject
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() =>
                        action.mutate({ kind: "approve", entity, id: item.id })
                      }
                      style={{
                        flex: 1,
                        paddingVertical: 8,
                        borderRadius: 8,
                        backgroundColor: "#2563EB",
                        alignItems: "center",
                        flexDirection: "row",
                        justifyContent: "center",
                        gap: 4,
                      }}
                    >
                      <Check size={12} color="#FFFFFF" />
                      <Text
                        style={{
                          color: "#FFFFFF",
                          fontSize: 12,
                          fontFamily: "Inter_500Medium",
                        }}
                      >
                        Approve
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
}
