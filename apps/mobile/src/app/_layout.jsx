import { useAuth } from "@/utils/auth/useAuth";
import { AuthModal } from "@/utils/auth/useAuthModal";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout() {
  const { initiate, isReady } = useAuth();
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    initiate();
  }, [initiate]);

  useEffect(() => {
    if (isReady && fontsLoaded) SplashScreen.hideAsync();
  }, [isReady, fontsLoaded]);

  if (!isReady || !fontsLoaded) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AuthModal />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: "#FFFFFF" },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" />
          <Stack.Screen
            name="paper/[id]"
            options={{ animation: "slide_from_right" }}
          />
          <Stack.Screen
            name="paper/[id]/view"
            options={{ animation: "fade" }}
          />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="review-queue" />
          <Stack.Screen name="bookmarks" />
          <Stack.Screen name="requests" />
          <Stack.Screen name="leaderboard" />
          <Stack.Screen name="premium" />
          <Stack.Screen name="withdrawals" />
          <Stack.Screen name="add-university" />
          <Stack.Screen name="admin" />
          <Stack.Screen name="u/[id]" />
          <Stack.Screen name="u/[id]/p/[programId]" />
          <Stack.Screen name="c/[id]" />
          <Stack.Screen name="profile/[id]" />
        </Stack>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
