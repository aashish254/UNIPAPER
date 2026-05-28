import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import useUser from "@/utils/auth/useUser";
import Pill from "@/components/Pill";
import {
  Bell,
  Search,
  Sparkles,
  TrendingUp,
  Eye,
  Crown,
} from "lucide-react-native";
import { StatusBar } from "expo-status-bar";

export default function HomeTab() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: user } = useUser();

  const { data, isLoading } = useQuery({
    queryKey: ["home-feed"],
    queryFn: async () => {
      const r = await fetch("/api/home-feed");
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });

  const { data: meData } = useQuery({
    queryKey: ["me-mobile"],
    queryFn: async () => (await fetch("/api/me/profile")).json(),
    enabled: !!user,
  });

  const subscribed = data?.subscribed || [];
  const trending = data?.trending || [];

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: 12,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View>
          <Text
            style={{
              fontFamily: "Inter_500Medium",
              fontSize: 12,
              color: "#6B7280",
            }}
          >
            Unipaper
          </Text>
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 24,
              color: "#111827",
              letterSpacing: -0.5,
            }}
          >
            {user
              ? `Hi, ${(meData?.profile?.display_name || user.name || "Student").split(" ")[0]}`
              : "Welcome"}
          </Text>
        </View>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/browse")}
            style={iconBtn}
          >
            <Search size={18} color="#111827" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push("/notifications")}
            style={iconBtn}
          >
            <Bell size={18} color="#111827" />
            {meData?.unreadNotifications > 0 && (
              <View
                style={{
                  position: "absolute",
                  top: 8,
                  right: 8,
                  width: 7,
                  height: 7,
                  borderRadius: 4,
                  backgroundColor: "#2563EB",
                }}
              />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Premium banner */}
        {user && !meData?.premiumExpiresAt && (
          <TouchableOpacity
            onPress={() => router.push("/premium")}
            style={{
              marginHorizontal: 20,
              marginBottom: 16,
              backgroundColor: "#EFF6FF",
              borderWidth: 1,
              borderColor: "#DBEAFE",
              borderRadius: 12,
              padding: 14,
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
            }}
          >
            <Crown size={18} color="#2563EB" />
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 13,
                  color: "#1E40AF",
                }}
              >
                Skip the ads
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 11,
                  color: "#3B82F6",
                  marginTop: 2,
                }}
              >
                30 days of ad-free viewing
              </Text>
            </View>
            <Text
              style={{
                fontFamily: "Inter_500Medium",
                fontSize: 12,
                color: "#2563EB",
              }}
            >
              Try Premium →
            </Text>
          </TouchableOpacity>
        )}

        {/* Subscribed */}
        {user && subscribed.length > 0 && (
          <View style={{ marginBottom: 24 }}>
            <SectionHeader title="From your courses" icon={Sparkles} />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ flexGrow: 0 }}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
            >
              {subscribed.map((p) => (
                <PaperCard
                  key={p.id}
                  paper={p}
                  onPress={() => router.push(`/paper/${p.id}`)}
                  compact
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Trending */}
        <View>
          <SectionHeader title="Trending now" icon={TrendingUp} />
          {isLoading ? (
            <ActivityIndicator style={{ marginTop: 20 }} color="#2563EB" />
          ) : trending.length === 0 ? (
            <View
              style={{
                marginHorizontal: 20,
                padding: 32,
                borderWidth: 1,
                borderColor: "#E5E7EB",
                borderRadius: 12,
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 14,
                  color: "#111827",
                }}
              >
                No papers yet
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
                Be the first to upload one and start earning.
              </Text>
            </View>
          ) : (
            <View style={{ paddingHorizontal: 20, gap: 10 }}>
              {trending.map((p) => (
                <PaperRow
                  key={p.id}
                  paper={p}
                  onPress={() => router.push(`/paper/${p.id}`)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const iconBtn = {
  width: 36,
  height: 36,
  borderRadius: 8,
  borderWidth: 1,
  borderColor: "#E5E7EB",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#FFFFFF",
};

function SectionHeader({ title, icon: Icon }) {
  return (
    <View
      style={{
        paddingHorizontal: 20,
        marginBottom: 12,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
      }}
    >
      <Icon size={14} color="#6B7280" />
      <Text
        style={{
          fontFamily: "Inter_600SemiBold",
          fontSize: 14,
          color: "#111827",
        }}
      >
        {title}
      </Text>
    </View>
  );
}

function PaperCard({ paper, onPress, compact }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        width: compact ? 240 : "auto",
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 12,
        padding: 14,
      }}
    >
      <Text
        numberOfLines={2}
        style={{
          fontFamily: "Inter_600SemiBold",
          fontSize: 13,
          color: "#111827",
        }}
      >
        {paper.title ||
          `${paper.course_code} · ${paper.exam_type_name} · ${paper.year}`}
      </Text>
      <View
        style={{
          flexDirection: "row",
          gap: 6,
          marginTop: 10,
          flexWrap: "wrap",
        }}
      >
        <Pill>{paper.year}</Pill>
        <Pill>Sem {paper.semester}</Pill>
        <Pill>{paper.exam_type_name}</Pill>
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginTop: 10,
          gap: 4,
        }}
      >
        <Eye size={11} color="#6B7280" />
        <Text
          style={{
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: "#6B7280",
          }}
        >
          {paper.view_count || 0} views
        </Text>
      </View>
    </TouchableOpacity>
  );
}

function PaperRow({ paper, onPress }) {
  const title =
    paper.title ||
    `${paper.course_code} · ${paper.exam_type_name} · ${paper.year}`;
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: "#FFFFFF",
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
          fontSize: 14,
          color: "#111827",
        }}
      >
        {title}
      </Text>
      {paper.university_name && (
        <Text
          style={{
            fontFamily: "Inter_400Regular",
            fontSize: 11,
            color: "#6B7280",
            marginTop: 2,
          }}
        >
          {paper.university_name}
        </Text>
      )}
      <View
        style={{
          flexDirection: "row",
          gap: 6,
          marginTop: 10,
          flexWrap: "wrap",
        }}
      >
        <Pill>{paper.year}</Pill>
        <Pill>Sem {paper.semester}</Pill>
        <Pill>{paper.exam_type_name}</Pill>
        <Pill>{paper.view_count || 0} views</Pill>
      </View>
    </TouchableOpacity>
  );
}
