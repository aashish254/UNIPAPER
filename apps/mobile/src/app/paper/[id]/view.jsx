import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { StatusBar } from "expo-status-bar";
import {
  ArrowLeft,
  Play,
  Lock,
  AlertTriangle,
  Crown,
} from "lucide-react-native";
import useUser from "@/utils/auth/useUser";
import { useAuth } from "@/utils/auth/useAuth";
import { useQuery } from "@tanstack/react-query";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

export default function PaperViewerScreen() {
  const { id } = useLocalSearchParams();
  const paperId = parseInt(id, 10);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: user, loading: userLoading } = useUser();
  const { signIn } = useAuth();

  const [stage, setStage] = useState("loading"); // loading | gate | watching | viewing | error | suspended
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [viewData, setViewData] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const { data: premiumData } = useQuery({
    queryKey: ["premium-status"],
    queryFn: async () => (await fetch("/api/me/premium-status")).json(),
    enabled: !!user,
  });

  const unlock = useCallback(
    async (adWatched) => {
      setStage("watching");
      try {
        const r = await fetch(`/api/papers/${paperId}/view`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            adWatched,
            adImpressionId: adWatched ? `mobile-${Date.now()}` : null,
          }),
        });
        const data = await r.json();
        if (!r.ok) {
          if (data.needsAd) return setStage("gate");
          if (r.status === 403) {
            setErrorMsg(data.error || "Access denied");
            return setStage("suspended");
          }
          throw new Error(data.error || "Failed");
        }
        setViewData(data);
        setStage("viewing");
      } catch (e) {
        setErrorMsg(e.message);
        setStage("error");
      }
    },
    [paperId],
  );

  // On mount: check auth & premium
  useEffect(() => {
    if (userLoading) return;
    if (!user) {
      signIn();
      return;
    }
    if (premiumData === undefined) return;
    if (premiumData?.isPremium) unlock(false);
    else setStage("gate");
  }, [user, userLoading, premiumData, unlock, signIn]);

  const startAd = () => {
    setStage("watching");
    setSecondsLeft(5);
    let s = 5;
    const interval = setInterval(() => {
      s -= 1;
      setSecondsLeft(s);
      if (s <= 0) {
        clearInterval(interval);
        unlock(true);
      }
    }, 1000);
  };

  return (
    <View
      style={{ flex: 1, backgroundColor: "#111827", paddingTop: insets.top }}
    >
      <StatusBar style="light" />
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 16,
          paddingVertical: 10,
          borderBottomWidth: 1,
          borderBottomColor: "#1F2937",
        }}
      >
        <TouchableOpacity onPress={() => router.back()} hitSlop={10}>
          <ArrowLeft size={20} color="#E5E7EB" />
        </TouchableOpacity>
        <Text
          style={{
            marginLeft: 12,
            color: "#E5E7EB",
            fontFamily: "Inter_500Medium",
            fontSize: 14,
          }}
        >
          Secure viewer
        </Text>
        {viewData?.watermark?.name && (
          <Text
            style={{
              marginLeft: "auto",
              color: "#9CA3AF",
              fontFamily: "Inter_400Regular",
              fontSize: 11,
            }}
          >
            {viewData.watermark.name}
          </Text>
        )}
      </View>

      {stage === "loading" && (
        <Center>
          <ActivityIndicator color="#FFFFFF" />
        </Center>
      )}

      {stage === "gate" && (
        <Center>
          <View style={cardStyle}>
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: "rgba(59,130,246,0.15)",
                alignItems: "center",
                justifyContent: "center",
                alignSelf: "center",
              }}
            >
              <Lock size={20} color="#60A5FA" />
            </View>
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 17,
                color: "#FFFFFF",
                textAlign: "center",
                marginTop: 14,
              }}
            >
              Watch a short ad to unlock
            </Text>
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 12,
                color: "#9CA3AF",
                textAlign: "center",
                marginTop: 4,
              }}
            >
              5 seconds. 40% of revenue goes to the uploader.
            </Text>
            <TouchableOpacity
              onPress={startAd}
              style={{
                marginTop: 16,
                backgroundColor: "#2563EB",
                paddingVertical: 12,
                borderRadius: 8,
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <Play size={14} color="#FFFFFF" />
              <Text
                style={{
                  color: "#FFFFFF",
                  fontFamily: "Inter_500Medium",
                  fontSize: 14,
                }}
              >
                Watch ad
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push("/premium")}
              style={{
                marginTop: 8,
                alignItems: "center",
                paddingVertical: 8,
                flexDirection: "row",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <Crown size={13} color="#60A5FA" />
              <Text
                style={{
                  color: "#60A5FA",
                  fontFamily: "Inter_500Medium",
                  fontSize: 13,
                }}
              >
                Skip ads with Premium
              </Text>
            </TouchableOpacity>
          </View>
        </Center>
      )}

      {stage === "watching" && (
        <Center>
          <View style={cardStyle}>
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 48,
                color: "#FFFFFF",
                textAlign: "center",
              }}
            >
              {secondsLeft}
            </Text>
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 13,
                color: "#9CA3AF",
                textAlign: "center",
                marginTop: 4,
              }}
            >
              Ad playing…
            </Text>
            <View
              style={{
                marginTop: 18,
                padding: 24,
                backgroundColor: "#1F2937",
                borderRadius: 8,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 11,
                  color: "#6B7280",
                  textAlign: "center",
                }}
              >
                [ Ad placeholder ] Real AdMob ads will appear here once
                configured.
              </Text>
            </View>
          </View>
        </Center>
      )}

      {stage === "suspended" && (
        <Center>
          <View style={cardStyle}>
            <AlertTriangle
              size={32}
              color="#F97316"
              style={{ alignSelf: "center" }}
            />
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 16,
                color: "#FFFFFF",
                textAlign: "center",
                marginTop: 10,
              }}
            >
              Access suspended
            </Text>
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 12,
                color: "#9CA3AF",
                textAlign: "center",
                marginTop: 6,
              }}
            >
              {errorMsg}
            </Text>
          </View>
        </Center>
      )}

      {stage === "error" && (
        <Center>
          <View style={cardStyle}>
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 16,
                color: "#FFFFFF",
                textAlign: "center",
              }}
            >
              Could not load paper
            </Text>
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 12,
                color: "#9CA3AF",
                textAlign: "center",
                marginTop: 4,
              }}
            >
              {errorMsg}
            </Text>
          </View>
        </Center>
      )}

      {stage === "viewing" && viewData && <SecureViewer viewData={viewData} />}
    </View>
  );
}

const cardStyle = {
  backgroundColor: "rgba(31, 41, 55, 0.6)",
  borderWidth: 1,
  borderColor: "#374151",
  borderRadius: 12,
  padding: 24,
  maxWidth: 380,
};

function Center({ children }) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 24,
      }}
    >
      {children}
    </View>
  );
}

function SecureViewer({ viewData }) {
  const { fileUrl, mimeType, watermark } = viewData;
  const isImage = (mimeType || "").startsWith("image/");
  const wmText = `${watermark.name} · ${watermark.email} · ${watermark.token}`;

  // Build an HTML wrapper for the WebView that renders the file with watermark overlay
  const html = isImage
    ? `
    <!doctype html><html><head><meta name='viewport' content='width=device-width, initial-scale=1'/>
    <style>
      html, body { margin:0; padding:0; background:#fff; overflow:hidden; }
      .wrap { position:relative; min-height:100vh; }
      .doc { width:100%; height:auto; user-select:none; -webkit-user-select:none; pointer-events:none; }
      .wm { position:absolute; inset:0; pointer-events:none; transform:rotate(-30deg); display:flex; flex-wrap:wrap; align-content:center; justify-content:center; opacity:0.18; overflow:hidden; }
      .wm span { font-family:Inter,-apple-system,sans-serif; font-size:11px; color:#111827; margin:24px; white-space:nowrap; }
    </style></head>
    <body oncontextmenu='return false'>
      <div class='wrap'>
        <img class='doc' src='${fileUrl}' draggable='false' />
        <div class='wm'>${Array(40).fill(`<span>${wmText}</span>`).join("")}</div>
      </div>
    </body></html>
  `
    : `
    <!doctype html><html><head><meta name='viewport' content='width=device-width, initial-scale=1'/>
    <style>
      html, body { margin:0; padding:0; background:#fff; overflow:hidden; height:100%; }
      .wrap { position:relative; height:100vh; width:100vw; }
      iframe { width:100%; height:100%; border:0; }
      .wm { position:absolute; inset:0; pointer-events:none; transform:rotate(-30deg); display:flex; flex-wrap:wrap; align-content:center; justify-content:center; opacity:0.16; overflow:hidden; z-index:10; }
      .wm span { font-family:Inter,-apple-system,sans-serif; font-size:11px; color:#111827; margin:24px; white-space:nowrap; }
    </style></head>
    <body oncontextmenu='return false'>
      <div class='wrap'>
        <iframe src='${fileUrl}#toolbar=0&navpanes=0' allowfullscreen='false'></iframe>
        <div class='wm'>${Array(50).fill(`<span>${wmText}</span>`).join("")}</div>
      </div>
    </body></html>
  `;

  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <WebView
        originWhitelist={["*"]}
        source={{ html }}
        style={{ flex: 1 }}
        allowsLinkPreview={false}
        startInLoadingState
        renderLoading={() => (
          <ActivityIndicator color="#2563EB" style={{ marginTop: 40 }} />
        )}
      />
    </View>
  );
}
