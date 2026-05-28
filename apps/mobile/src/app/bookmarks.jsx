import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { Bookmark } from "lucide-react-native";
import ScreenHeader from "@/components/ScreenHeader";
import Pill from "@/components/Pill";

export default function BookmarksScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data, isLoading } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: async () => (await fetch("/api/bookmarks")).json(),
  });
  const bookmarks = data?.bookmarks || [];

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <ScreenHeader title="Bookmarks" />
      {isLoading ? (
        <ActivityIndicator color="#2563EB" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={bookmarks}
          keyExtractor={(b) => String(b.id)}
          contentContainerStyle={{ padding: 20, gap: 10, paddingBottom: 100 }}
          ListEmptyComponent={
            <View style={{ alignItems: "center", padding: 40 }}>
              <Bookmark size={28} color="#9CA3AF" />
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 14,
                  color: "#111827",
                  marginTop: 8,
                }}
              >
                No bookmarks yet
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 12,
                  color: "#6B7280",
                  marginTop: 4,
                  textAlign: "center",
                }}
              >
                Save papers from their detail screen to find them here.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => router.push(`/paper/${item.paper_id}`)}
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
                {item.title ||
                  `${item.course_code} · ${item.exam_type_name} · ${item.year}`}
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
                <Pill>Sem {item.semester}</Pill>
                <Pill>{item.exam_type_name}</Pill>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}
