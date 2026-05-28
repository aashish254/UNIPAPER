import { View, Text } from "react-native";

export default function Pill({ children, variant = "outline", dotColor }) {
  if (variant === "soft") {
    return (
      <View
        style={{
          backgroundColor: "#EFF6FF",
          borderRadius: 999,
          paddingHorizontal: 10,
          paddingVertical: 5,
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
        }}
      >
        <Text
          style={{
            color: "#2563EB",
            fontFamily: "Inter_500Medium",
            fontSize: 12,
          }}
        >
          {children}
        </Text>
      </View>
    );
  }
  if (variant === "status") {
    return (
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderWidth: 1,
          borderColor: "#E5E7EB",
          borderRadius: 999,
          paddingHorizontal: 10,
          paddingVertical: 4,
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
        }}
      >
        <View
          style={{
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: dotColor || "#10B981",
          }}
        />
        <Text
          style={{
            color: "#374151",
            fontFamily: "Inter_500Medium",
            fontSize: 11,
          }}
        >
          {children}
        </Text>
      </View>
    );
  }
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 4,
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <Text
        style={{
          color: "#374151",
          fontFamily: "Inter_500Medium",
          fontSize: 11,
        }}
      >
        {children}
      </Text>
    </View>
  );
}
