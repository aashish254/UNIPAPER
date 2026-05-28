import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { Search, Plus } from "lucide-react-native";
import Pill from "@/components/Pill";
import useUser from "@/utils/auth/useUser";

export default function BrowseTab() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const { data: user } = useUser();

  const { data, isLoading } = useQuery({
    queryKey: ["universities", search],
    queryFn: async () => {
      const r = await fetch(
        `/api/universities?search=${encodeURIComponent(search)}`,
      );
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });
  const universities = data?.universities || [];

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 24,
              color: "#111827",
              letterSpacing: -0.5,
            }}
          >
            Browse
          </Text>
          {user && (
            <TouchableOpacity
              onPress={() => router.push("/add-university")}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                backgroundColor: "#EFF6FF",
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 8,
              }}
            >
              <Plus size={14} color="#2563EB" />
              <Text
                style={{
                  color: "#2563EB",
                  fontFamily: "Inter_500Medium",
                  fontSize: 12,
                }}
              >
                Add
              </Text>
            </TouchableOpacity>
          )}
        </View>
        <View
          style={{
            marginTop: 12,
            flexDirection: "row",
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#E5E7EB",
            borderRadius: 8,
            paddingHorizontal: 10,
            height: 40,
          }}
        >
          <Search size={16} color="#9CA3AF" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search universities…"
            placeholderTextColor="#9CA3AF"
            style={{
              flex: 1,
              marginLeft: 8,
              fontFamily: "Inter_400Regular",
              fontSize: 14,
              color: "#111827",
            }}
          />
        </View>
      </View>

      {isLoading ? (
        <ActivityIndicator color="#2563EB" style={{ marginTop: 30 }} />
      ) : (
        <FlatList
          data={universities}
          keyExtractor={(u) => String(u.id)}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: 100,
            gap: 10,
          }}
          ListEmptyComponent={
            <View style={{ alignItems: "center", padding: 40 }}>
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 14,
                  color: "#111827",
                }}
              >
                No universities yet
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 12,
                  color: "#6B7280",
                  marginTop: 4,
                }}
              >
                Be the first to add yours.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => router.push(`/u/${item.id}`)}
              style={{
                backgroundColor: "#FFFFFF",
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
                {item.name}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 11,
                  color: "#6B7280",
                  marginTop: 2,
                }}
              >
                {[item.city, item.country].filter(Boolean).join(", ") || "—"}
              </Text>
              <View style={{ flexDirection: "row", gap: 6, marginTop: 10 }}>
                <Pill>{item.program_count || 0} programs</Pill>
                <Pill>{item.paper_count || 0} papers</Pill>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}
