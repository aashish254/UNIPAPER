import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import ScreenHeader from "@/components/ScreenHeader";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";

export default function AddUniversityScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [err, setErr] = useState(null);

  const submit = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/universities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, city, country }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Failed");
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["universities"] });
      router.back();
    },
    onError: (e) => setErr(e.message),
  });

  return (
    <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
      <View
        style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
      >
        <StatusBar style="dark" />
        <ScreenHeader title="Add university" />
        <View style={{ padding: 20, gap: 12 }}>
          <View>
            <Text style={lbl}>Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Anna University"
              placeholderTextColor="#9CA3AF"
              style={inputStyle}
            />
          </View>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={lbl}>City</Text>
              <TextInput
                value={city}
                onChangeText={setCity}
                placeholder="Chennai"
                placeholderTextColor="#9CA3AF"
                style={inputStyle}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={lbl}>Country</Text>
              <TextInput
                value={country}
                onChangeText={setCountry}
                placeholder="India"
                placeholderTextColor="#9CA3AF"
                style={inputStyle}
              />
            </View>
          </View>
          <Text style={{ fontSize: 11, color: "#6B7280" }}>
            Submissions are reviewed by admins before going live.
          </Text>
          {err && <Text style={{ color: "#EF4444", fontSize: 12 }}>{err}</Text>}
          <TouchableOpacity
            onPress={() => submit.mutate()}
            disabled={!name.trim() || submit.isPending}
            style={{
              backgroundColor: name.trim() ? "#2563EB" : "#E5E7EB",
              paddingVertical: 12,
              borderRadius: 8,
              alignItems: "center",
              marginTop: 8,
            }}
          >
            {submit.isPending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text
                style={{
                  color: name.trim() ? "#FFFFFF" : "#9CA3AF",
                  fontFamily: "Inter_500Medium",
                  fontSize: 14,
                }}
              >
                Submit
              </Text>
            )}
          </TouchableOpacity>
        </View>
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
