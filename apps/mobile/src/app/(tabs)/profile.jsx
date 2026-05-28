import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  LogIn,
  LogOut,
  Bookmark,
  Megaphone,
  Trophy,
  Crown,
  Bell,
  ShieldCheck,
  ChevronRight,
  Award,
  Wallet,
} from "lucide-react-native";
import { useAuth } from "@/utils/auth/useAuth";
import useUser from "@/utils/auth/useUser";
import Pill from "@/components/Pill";

export default function ProfileTab() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: user } = useUser();
  const { signIn, signOut } = useAuth();

  const { data: meData } = useQuery({
    queryKey: ["me-mobile"],
    queryFn: async () => (await fetch("/api/me/profile")).json(),
    enabled: !!user,
  });

  if (!user) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#FFFFFF",
          paddingTop: insets.top,
          padding: 24,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StatusBar style="dark" />
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 22,
            color: "#111827",
            letterSpacing: -0.3,
          }}
        >
          Sign in to Unipaper
        </Text>
        <Text
          style={{
            fontFamily: "Inter_400Regular",
            fontSize: 13,
            color: "#6B7280",
            marginTop: 6,
            textAlign: "center",
          }}
        >
          Track your earnings, save papers, and contribute to the library.
        </Text>
        <TouchableOpacity
          onPress={() => signIn()}
          style={{
            marginTop: 20,
            backgroundColor: "#2563EB",
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 8,
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
          }}
        >
          <LogIn size={16} color="#FFFFFF" />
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
    );
  }

  const profile = meData?.profile;
  const links = [
    { icon: Bookmark, label: "Bookmarks", route: "/bookmarks" },
    { icon: ShieldCheck, label: "Review queue", route: "/review-queue" },
    { icon: Megaphone, label: "Paper requests", route: "/requests" },
    { icon: Trophy, label: "Leaderboard", route: "/leaderboard" },
    { icon: Wallet, label: "Withdrawals", route: "/withdrawals" },
    { icon: Crown, label: "Premium", route: "/premium" },
    { icon: Bell, label: "Notifications", route: "/notifications" },
  ];

  return (
    <View
      style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View
          style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}
        >
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 24,
              color: "#111827",
              letterSpacing: -0.5,
            }}
          >
            Profile
          </Text>
        </View>

        <View
          style={{
            marginHorizontal: 20,
            borderWidth: 1,
            borderColor: "#E5E7EB",
            borderRadius: 12,
            padding: 16,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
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
                {(profile?.display_name || user.email || "S")
                  .slice(0, 1)
                  .toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 16,
                  color: "#111827",
                }}
              >
                {profile?.display_name || "Student"}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 12,
                  color: "#6B7280",
                  marginTop: 1,
                }}
              >
                {user.email}
              </Text>
            </View>
          </View>
          {profile && (
            <View
              style={{
                flexDirection: "row",
                gap: 6,
                marginTop: 12,
                flexWrap: "wrap",
              }}
            >
              <Pill>
                <Award size={11} color="#374151" />{" "}
                {profile.badge_level.replace("_", " ")}
              </Pill>
              <Pill>Rep {profile.reputation_score}</Pill>
              {meData?.premiumExpiresAt && (
                <Pill variant="status" dotColor="#2563EB">
                  Premium
                </Pill>
              )}
            </View>
          )}
        </View>

        <View
          style={{
            marginTop: 16,
            marginHorizontal: 20,
            borderWidth: 1,
            borderColor: "#E5E7EB",
            borderRadius: 12,
            overflow: "hidden",
          }}
        >
          {links.map((l, i) => {
            const Icon = l.icon;
            return (
              <TouchableOpacity
                key={l.route}
                onPress={() => router.push(l.route)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 14,
                  paddingVertical: 14,
                  borderTopWidth: i === 0 ? 0 : 1,
                  borderTopColor: "#F3F4F6",
                }}
              >
                <Icon size={16} color="#6B7280" />
                <Text
                  style={{
                    flex: 1,
                    marginLeft: 12,
                    fontFamily: "Inter_500Medium",
                    fontSize: 14,
                    color: "#111827",
                  }}
                >
                  {l.label}
                </Text>
                <ChevronRight size={14} color="#9CA3AF" />
              </TouchableOpacity>
            );
          })}
        </View>

        {meData?.isAdmin && (
          <TouchableOpacity
            onPress={() => router.push("/admin")}
            style={{
              marginTop: 12,
              marginHorizontal: 20,
              backgroundColor: "#EFF6FF",
              borderColor: "#DBEAFE",
              borderWidth: 1,
              borderRadius: 12,
              padding: 14,
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
            }}
          >
            <ShieldCheck size={16} color="#2563EB" />
            <Text
              style={{
                flex: 1,
                fontFamily: "Inter_500Medium",
                fontSize: 14,
                color: "#1E40AF",
              }}
            >
              Admin panel
            </Text>
            <ChevronRight size={14} color="#2563EB" />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={() =>
            Alert.alert(
              "Sign out?",
              "You'll need to sign in again to upload or earn.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Sign out",
                  style: "destructive",
                  onPress: () => signOut(),
                },
              ],
            )
          }
          style={{
            marginTop: 24,
            marginHorizontal: 20,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingVertical: 12,
          }}
        >
          <LogOut size={14} color="#6B7280" />
          <Text
            style={{
              color: "#6B7280",
              fontFamily: "Inter_500Medium",
              fontSize: 14,
            }}
          >
            Sign out
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
