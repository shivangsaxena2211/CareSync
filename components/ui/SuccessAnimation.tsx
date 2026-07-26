import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "@/components/ui/Text";

interface SuccessAnimationProps {
  visible: boolean;
  message?: string;
  onComplete?: () => void;
}

/** Animated checkmark overlay for successful actions */
export function SuccessAnimation({
  visible,
  message = "Success!",
  onComplete,
}: SuccessAnimationProps) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 200 });
      scale.value = withSequence(
        withSpring(1.2, { damping: 8 }),
        withSpring(1, { damping: 10 }, () => {
          if (onComplete) runOnJS(onComplete)();
        })
      );
      const timer = setTimeout(() => {
        opacity.value = withTiming(0, { duration: 300 });
      }, 1800);
      return () => clearTimeout(timer);
    }
  }, [visible, scale, opacity, onComplete]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        overlayStyle,
        {
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.45)",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 999,
        },
      ]}
    >
      <Animated.View style={iconStyle}>
        <View className="items-center rounded-3xl bg-white px-10 py-8">
          <View className="mb-3 h-16 w-16 items-center justify-center rounded-full bg-accent-100">
            <Ionicons name="checkmark-circle" size={48} color="#059669" />
          </View>
          <Text variant="heading-sm">{message}</Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
}
