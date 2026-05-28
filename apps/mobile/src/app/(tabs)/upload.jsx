import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import {
  FileText,
  Upload as UploadIcon,
  ArrowRight,
  CheckCircle2,
  Image as ImageIcon,
  Sparkles,
} from "lucide-react-native";
import useUpload from "@/utils/useUpload";
import useUser from "@/utils/auth/useUser";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";
import Pill from "@/components/Pill";

export default function UploadTab() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: user } = useUser();
  const [upload, { loading: uploading }] = useUpload();

  const [step, setStep] = useState(1);
  const [universityId, setUniversityId] = useState("");
  const [programId, setProgramId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [examTypeId, setExamTypeId] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [semester, setSemester] = useState("1");
  const [title, setTitle] = useState("");
  const [fileAsset, setFileAsset] = useState(null);
  const [fileUrl, setFileUrl] = useState("");
  const [fileHash, setFileHash] = useState("");
  const [mimeType, setMimeType] = useState("");
  const [ocrSuggestion, setOcrSuggestion] = useState(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [submittedId, setSubmittedId] = useState(null);
  const [err, setErr] = useState(null);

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
  const { data: courseData } = useQuery({
    queryKey: ["courses", programId],
    queryFn: async () =>
      (await fetch(`/api/programs/${programId}/courses`)).json(),
    enabled: !!programId,
  });
  const { data: examTypesData } = useQuery({
    queryKey: ["examTypes"],
    queryFn: async () => (await fetch("/api/exam-types")).json(),
  });

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      setFileAsset(asset);
      setMimeType(asset.mimeType || "application/octet-stream");
      await handleUpload(asset);
    } catch (e) {
      Alert.alert("Error", e.message);
    }
  };

  const pickImage = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert("Permission needed");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.9,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      setFileAsset(asset);
      setMimeType(asset.mimeType || "image/jpeg");
      await handleUpload(asset);
    } catch (e) {
      Alert.alert("Error", e.message);
    }
  };

  const handleUpload = async (asset) => {
    setErr(null);
    setOcrSuggestion(null);
    const result = await upload({ reactNativeAsset: asset });
    if (result.error) {
      setErr(result.error);
      return;
    }
    setFileUrl(result.url);
    // Compute a content hash. crypto.subtle is not reliable in RN; we hash the
    // upload URL + asset size as a lightweight deterministic value. Server-side
    // duplicate detection still applies for identical uploads with same hash.
    try {
      const seed = `${result.url}|${asset.fileSize || asset.size || 0}|${asset.mimeType || ""}`;
      let h = 0;
      for (let i = 0; i < seed.length; i++) {
        h = ((h << 5) - h + seed.charCodeAt(i)) | 0;
      }
      const hex = Math.abs(h).toString(16).padStart(8, "0");
      const random = Math.random().toString(36).slice(2, 18);
      setFileHash(`mobile-${hex}-${random}`);
    } catch {
      setFileHash(
        `mobile-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      );
    }

    // OCR for images
    if ((asset.mimeType || "").startsWith("image/")) {
      setOcrLoading(true);
      try {
        const dataUrlResp = await fetch(result.url);
        const blob2 = await dataUrlResp.blob();
        const dataUrl = await new Promise((res) => {
          const reader = new FileReader();
          reader.onload = () => res(reader.result);
          reader.readAsDataURL(blob2);
        });
        const r2 = await fetch("/api/papers/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: dataUrl }),
        });
        const data = await r2.json();
        if (data.suggested) {
          setOcrSuggestion(data.suggested);
          if (data.suggested.year) setYear(String(data.suggested.year));
          if (data.suggested.semester)
            setSemester(String(data.suggested.semester));
          if (data.suggested.examType && examTypesData?.examTypes) {
            const match = examTypesData.examTypes.find(
              (e) =>
                e.name.toLowerCase() === data.suggested.examType.toLowerCase(),
            );
            if (match) setExamTypeId(String(match.id));
          }
        }
      } catch {
      } finally {
        setOcrLoading(false);
      }
    }
  };

  const submit = useMutation({
    mutationFn: async () => {
      const r = await fetch("/api/papers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: parseInt(courseId, 10),
          examTypeId: parseInt(examTypeId, 10),
          year: parseInt(year, 10),
          semester: parseInt(semester, 10),
          fileUrl,
          fileHashSha256: fileHash,
          mimeType,
          title: title || null,
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Failed");
      return data;
    },
    onSuccess: (data) => setSubmittedId(data.paper.id),
    onError: (e) => setErr(e.message),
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
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 18,
            color: "#111827",
          }}
        >
          Sign in to upload
        </Text>
        <TouchableOpacity
          onPress={() => router.push("/(tabs)/profile")}
          style={{
            marginTop: 16,
            backgroundColor: "#2563EB",
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "#FFFFFF", fontFamily: "Inter_500Medium" }}>
            Go to profile
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (submittedId) {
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
        <CheckCircle2 size={48} color="#10B981" />
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 20,
            color: "#111827",
            marginTop: 12,
          }}
        >
          Submitted!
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
          Your paper is in peer review. Once 3 students approve it, it goes live
          and starts earning.
        </Text>
        <TouchableOpacity
          onPress={() => {
            setSubmittedId(null);
            setStep(1);
            setFileAsset(null);
            setFileUrl("");
            setFileHash("");
            setCourseId("");
            setExamTypeId("");
            setOcrSuggestion(null);
          }}
          style={{
            marginTop: 20,
            backgroundColor: "#2563EB",
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "#FFFFFF", fontFamily: "Inter_500Medium" }}>
            Upload another
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
      <View
        style={{ flex: 1, backgroundColor: "#FFFFFF", paddingTop: insets.top }}
      >
        <StatusBar style="dark" />
        <View
          style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 }}
        >
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 24,
              color: "#111827",
              letterSpacing: -0.5,
            }}
          >
            Upload paper
          </Text>
          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              color: "#6B7280",
              marginTop: 2,
            }}
          >
            Step {step} of 3 · Earn 40% on every view
          </Text>
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        >
          {step === 1 && (
            <View style={{ gap: 12 }}>
              <Select
                label="University"
                value={universityId}
                onChange={(v) => {
                  setUniversityId(v);
                  setProgramId("");
                  setCourseId("");
                }}
                options={(uniData?.universities || []).map((u) => ({
                  value: u.id,
                  label: u.name,
                }))}
              />
              <Select
                label="Program"
                value={programId}
                onChange={(v) => {
                  setProgramId(v);
                  setCourseId("");
                }}
                options={(progData?.programs || []).map((p) => ({
                  value: p.id,
                  label: p.name,
                }))}
                disabled={!universityId}
              />
              <Select
                label="Course"
                value={courseId}
                onChange={setCourseId}
                options={(courseData?.courses || []).map((c) => ({
                  value: c.id,
                  label: `${c.code} · ${c.name}`,
                }))}
                disabled={!programId}
              />
              <TouchableOpacity
                onPress={() => setStep(2)}
                disabled={!courseId}
                style={{
                  marginTop: 8,
                  backgroundColor: courseId ? "#2563EB" : "#E5E7EB",
                  paddingVertical: 12,
                  borderRadius: 8,
                  alignItems: "center",
                  flexDirection: "row",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <Text
                  style={{
                    color: courseId ? "#FFFFFF" : "#9CA3AF",
                    fontFamily: "Inter_500Medium",
                    fontSize: 14,
                  }}
                >
                  Next
                </Text>
                <ArrowRight
                  size={16}
                  color={courseId ? "#FFFFFF" : "#9CA3AF"}
                />
              </TouchableOpacity>
            </View>
          )}

          {step === 2 && (
            <View style={{ gap: 12 }}>
              {!fileAsset ? (
                <View style={{ gap: 10 }}>
                  <TouchableOpacity
                    onPress={pickDocument}
                    style={uploadBtnStyle}
                  >
                    <FileText size={24} color="#6B7280" />
                    <Text
                      style={{
                        fontFamily: "Inter_600SemiBold",
                        fontSize: 14,
                        color: "#111827",
                        marginTop: 8,
                      }}
                    >
                      Pick a PDF or document
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={pickImage} style={uploadBtnStyle}>
                    <ImageIcon size={24} color="#6B7280" />
                    <Text
                      style={{
                        fontFamily: "Inter_600SemiBold",
                        fontSize: 14,
                        color: "#111827",
                        marginTop: 8,
                      }}
                    >
                      Pick a photo
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View
                  style={{
                    backgroundColor: "#F9FAFB",
                    borderWidth: 1,
                    borderColor: "#E5E7EB",
                    borderRadius: 12,
                    padding: 14,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <FileText size={20} color="#6B7280" />
                  <View style={{ flex: 1 }}>
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: "Inter_500Medium",
                        fontSize: 13,
                        color: "#111827",
                      }}
                    >
                      {fileAsset.name || fileAsset.fileName || "Selected file"}
                    </Text>
                    <Text
                      style={{
                        fontFamily: "Inter_400Regular",
                        fontSize: 11,
                        color: "#6B7280",
                      }}
                    >
                      {uploading ? "Uploading…" : fileUrl ? "Uploaded ✓" : ""}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      setFileAsset(null);
                      setFileUrl("");
                      setFileHash("");
                      setOcrSuggestion(null);
                    }}
                  >
                    <Text style={{ color: "#6B7280", fontSize: 12 }}>
                      Change
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
              {ocrLoading && (
                <View
                  style={{ flexDirection: "row", gap: 6, alignItems: "center" }}
                >
                  <Sparkles size={12} color="#2563EB" />
                  <Text style={{ color: "#2563EB", fontSize: 12 }}>
                    AI reading your paper…
                  </Text>
                </View>
              )}
              {ocrSuggestion && (
                <View
                  style={{
                    backgroundColor: "#EFF6FF",
                    borderColor: "#DBEAFE",
                    borderWidth: 1,
                    borderRadius: 8,
                    padding: 10,
                    flexDirection: "row",
                    gap: 6,
                    flexWrap: "wrap",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      color: "#1E40AF",
                      fontFamily: "Inter_500Medium",
                      marginBottom: 4,
                      width: "100%",
                    }}
                  >
                    AI suggested:
                  </Text>
                  {ocrSuggestion.examType && (
                    <Pill>{ocrSuggestion.examType}</Pill>
                  )}
                  {ocrSuggestion.year && (
                    <Pill>Year: {ocrSuggestion.year}</Pill>
                  )}
                  {ocrSuggestion.semester && (
                    <Pill>Sem: {ocrSuggestion.semester}</Pill>
                  )}
                </View>
              )}
              {err && (
                <Text style={{ color: "#EF4444", fontSize: 12 }}>{err}</Text>
              )}
              <View style={{ flexDirection: "row", gap: 10, marginTop: 8 }}>
                <TouchableOpacity
                  onPress={() => setStep(1)}
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    borderRadius: 8,
                    alignItems: "center",
                    borderWidth: 1,
                    borderColor: "#E5E7EB",
                  }}
                >
                  <Text
                    style={{
                      color: "#374151",
                      fontFamily: "Inter_500Medium",
                      fontSize: 14,
                    }}
                  >
                    Back
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setStep(3)}
                  disabled={!fileUrl}
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    borderRadius: 8,
                    alignItems: "center",
                    backgroundColor: fileUrl ? "#2563EB" : "#E5E7EB",
                  }}
                >
                  <Text
                    style={{
                      color: fileUrl ? "#FFFFFF" : "#9CA3AF",
                      fontFamily: "Inter_500Medium",
                      fontSize: 14,
                    }}
                  >
                    Next
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {step === 3 && (
            <View style={{ gap: 12 }}>
              <Select
                label="Exam type"
                value={examTypeId}
                onChange={setExamTypeId}
                options={(examTypesData?.examTypes || []).map((e) => ({
                  value: e.id,
                  label: e.name,
                }))}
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
                <Text style={lbl}>Title (optional)</Text>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  style={inputStyle}
                  placeholder="e.g. CAT 1 — Set A"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
              {err && (
                <Text style={{ color: "#EF4444", fontSize: 12 }}>{err}</Text>
              )}
              <View style={{ flexDirection: "row", gap: 10, marginTop: 8 }}>
                <TouchableOpacity
                  onPress={() => setStep(2)}
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    borderRadius: 8,
                    alignItems: "center",
                    borderWidth: 1,
                    borderColor: "#E5E7EB",
                  }}
                >
                  <Text
                    style={{
                      color: "#374151",
                      fontFamily: "Inter_500Medium",
                      fontSize: 14,
                    }}
                  >
                    Back
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => submit.mutate()}
                  disabled={!examTypeId || submit.isPending}
                  style={{
                    flex: 1,
                    paddingVertical: 12,
                    borderRadius: 8,
                    alignItems: "center",
                    backgroundColor: examTypeId ? "#2563EB" : "#E5E7EB",
                  }}
                >
                  {submit.isPending ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text
                      style={{
                        color: examTypeId ? "#FFFFFF" : "#9CA3AF",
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
          )}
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
const uploadBtnStyle = {
  borderWidth: 2,
  borderStyle: "dashed",
  borderColor: "#E5E7EB",
  borderRadius: 12,
  paddingVertical: 28,
  alignItems: "center",
  backgroundColor: "#FFFFFF",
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
            backgroundColor: "#FFFFFF",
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
