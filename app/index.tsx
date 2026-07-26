import { useEffect } from "react";
import { View, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
} from "react-native-reanimated";
import { router } from "expo-router";
import { Text } from "@/components/ui/Text";
import { APP_NAME, HOSPITAL_NAME } from "@/constants";
import { useAuthContext } from "@/providers/AuthProvider";

export default function SplashScreen() {
  const { isAuthenticated, isLoading } = useAuthContext();
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);

  useEffect(() => {
    opacity.value = withSequence(
      withTiming(1, { duration: 600 }),
      withDelay(800, withTiming(0, { duration: 400 }))
    );
    scale.value = withTiming(1, { duration: 600 });
  }, [opacity, scale]);

  useEffect(() => {
    if (isLoading) return;
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        router.replace("/(app)/(tabs)/home");
      } else {
        router.replace("/(auth)/login");
      }
    }, 1800);
    return () => clearTimeout(timer);
  }, [isLoading, isAuthenticated]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <LinearGradient colors={["#0D9488", "#0F766E", "#115E59"]} style={{ flex: 1 }}>
      <Animated.View
        style={[animStyle, { flex: 1, alignItems: "center", justifyContent: "center" }]}
      >
        <View className="mb-6 h-24 w-24 items-center justify-center rounded-3xl bg-white/20">
          <Image
            source={{
              uri: "https://ui-avatars.com/api/?name=CS&background=ffffff&color=0D9488&size=128&bold=true",
            }}
            style={{ width: 72, height: 72, borderRadius: 16 }}
          />
        </View>
        <Text variant="display-md" style={{ color: "#FFFFFF", fontWeight: "700" }}>
          {APP_NAME}
        </Text>
        <Text variant="body-md" style={{ color: "#CCFBF1", marginTop: 8 }}>
          {HOSPITAL_NAME}
        </Text>
      </Animated.View>
    </LinearGradient>
  );
}
