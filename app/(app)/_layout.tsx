import { Stack } from "expo-router";
import { useAuthContext } from "@/providers/AuthProvider";
import { LoadingState } from "@/components/ui/StateViews";
import { SafeScreen } from "@/components/ui/SafeScreen";

export default function AppLayout() {
  const { isLoading } = useAuthContext();

  if (isLoading) {
    return (
      <SafeScreen padded={false}>
        <LoadingState message="Loading your account..." />
      </SafeScreen>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="appointment/book" options={{ presentation: "modal" }} />
      <Stack.Screen name="appointment/[id]" />
      <Stack.Screen name="appointment/history" />
      <Stack.Screen name="doctor/[id]" />
      <Stack.Screen name="follow-ups/index" />
      <Stack.Screen name="settings" options={{ presentation: "modal" }} />
    </Stack>
  );
}
