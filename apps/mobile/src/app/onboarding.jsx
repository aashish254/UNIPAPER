import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GraduationCap, ArrowRight } from "lucide-react-native";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [universityId, setUniversityId] = useState("");
  const [programId, setProgramId] = useState("");
  const [year, setYear] = useState("1");
  const [semester, setSemester] = useState("1");
  const [referral, setReferral] = useState("");

  const { data: uniData } = useQuery({
    queryKey: ["universities-all"],
    queryFn: async () => (await fetch("/api/universities")).json(),
  });
  const { data: progData } = useQuery({
    queryKey: ["programs", universityId],
    queryFn: async () =>
      (await fetch(`/api/universities/${universityId}/programs`)).json(),
    enabled: !!universityId,
  });

  const save = useMutation({
    mutationFn: async () => {
      await fetch("/api/me/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          universityId: universityId ? parseInt(universityId, 10) : null,
          programId: programId ? parseInt(programId, 10) : null,
          currentYear: parseInt(year, 10),
          currentSemester: parseInt(semester, 10),
        }),
      });
      if (referral.trim()) {
        try {
          await fetch("/api/referrals/apply", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ referralCode: referral.trim() }),
          });
        } catch {}
      }
    },
    onSuccess: () => router.replace("/(tabs)/home"),
  });

  return (
    <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
      <View
        style={{
          flex: 1,
          backgroundColor: "#FFFFFF",
          paddingTop: insets.top + 20,
        }}
      >
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
          <GraduationCap size={28} color="#2563EB" />
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 24,
              color: "#111827",
              letterSpacing: -0.5,
              marginTop: 12,
            }}
          >
            Welcome to Unipaper
          </Text>
          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontSize: 13,
              color: "#6B7280",
              marginTop: 4,
            }}
          >
            Tell us about your studies — we'll personalize your feed.
          </Text>

          <View style={{ marginTop: 24, gap: 12 }}>
            <Select
              label="University"
              value={universityId}
              onChange={(v) => {
                setUniversityId(v);
                setProgramId("");
              }}
              options={(uniData?.universities || []).map((u) => ({
                value: u.id,
                label: u.name,
              }))}
            />
            <Select
              label="Program"
              value={programId}
              onChange={setProgramId}
              options={(progData?.programs || []).map((p) => ({
                value: p.id,
                label: p.name,
              }))}
              disabled={!universityId}
            />
            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={lbl}>Year</Text>
                <TextInput
                  value={year}
                  onChangeText={setYear}
                  keyboardType="number-pad"
                  style={inputStyle}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={lbl}>Semester</Text>
                <TextInput
                  value={semester}
                  onChangeText={setSemester}
                  keyboardType="number-pad"
                  style={inputStyle}
                />
              </View>
            </View>
            <View>
              <Text style={lbl}>Referral code (optional)</Text>
              <TextInput
                value={referral}
                onChangeText={(v) => setReferral(v.toUpperCase())}
                placeholder="UPAB12CD"
                placeholderTextColor="#9CA3AF"
                style={[inputStyle, { fontFamily: "Inter_500Medium" }]}
              />
            </View>
          </View>

          <TouchableOpacity
            onPress={() => save.mutate()}
            disabled={save.isPending}
            style={{
              marginTop: 24,
              backgroundColor: "#2563EB",
              paddingVertical: 14,
              borderRadius: 10,
              alignItems: "center",
              flexDirection: "row",
              justifyContent: "center",
              gap: 6,
            }}
          >
            {save.isPending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontFamily: "Inter_500Medium",
                    fontSize: 14,
                  }}
                >
                  Get started
                </Text>
                <ArrowRight size={14} color="#FFFFFF" />
              </>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.replace("/(tabs)/home")}
            style={{ marginTop: 10, alignItems: "center", paddingVertical: 8 }}
          >
            <Text style={{ color: "#6B7280", fontSize: 12 }}>Skip for now</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </KeyboardAvoidingAnimatedView>
  );
}

const lbl = {
  fontFamily: "Inter_500Medium",
  fontSize: 11,
  color: "#6B7280",
  marginBottom: 4,
};
const inputStyle = {
  borderWidth: 1,
  borderColor: "#E5E7EB",
  borderRadius: 8,
  paddingHorizontal: 12,
  paddingVertical: 10,
  fontFamily: "Inter_400Regular",
  fontSize: 14,
  color: "#111827",
};

function Select({ label, value, onChange, options, disabled }) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => String(o.value) === String(value));
  return (
    <View>
      <Text style={lbl}>{label}</Text>
      <TouchableOpacity
        disabled={disabled}
        onPress={() => setOpen(!open)}
        style={{
          ...inputStyle,
          opacity: disabled ? 0.5 : 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{
            color: selected ? "#111827" : "#9CA3AF",
            fontFamily: "Inter_400Regular",
            fontSize: 14,
          }}
        >
          {selected?.label || "— Select —"}
        </Text>
        <Text style={{ color: "#9CA3AF" }}>{open ? "▲" : "▼"}</Text>
      </TouchableOpacity>
      {open && (
        <View
          style={{
            marginTop: 4,
            maxHeight: 240,
            borderWidth: 1,
            borderColor: "#E5E7EB",
            borderRadius: 8,
          }}
        >
          <ScrollView nestedScrollEnabled>
            {options.map((o) => (
              <TouchableOpacity
                key={String(o.value)}
                onPress={() => {
                  onChange(String(o.value));
                  setOpen(false);
                }}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  borderBottomWidth: 1,
                  borderBottomColor: "#F3F4F6",
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter_400Regular",
                    fontSize: 14,
                    color: "#111827",
                  }}
                >
                  {o.label}
                </Text>
              </TouchableOpacity>
            ))}
            {options.length === 0 && (
              <Text style={{ padding: 12, color: "#9CA3AF", fontSize: 12 }}>
                No options
              </Text>
            )}
          </ScrollView>
        </View>
      )}
    </View>
  );
}
