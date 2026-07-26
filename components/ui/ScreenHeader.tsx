import { TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Text } from "./Text";
import { useTheme } from "@/providers/ThemeProvider";

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
}

export function ScreenHeader({
  title,
  subtitle,
  showBack = false,
  rightAction,
}: ScreenHeaderProps) {
  const { colors } = useTheme();

  return (
    <View className="mb-5 flex-row items-center justify-between pt-2">
      <View className="flex-1 flex-row items-center gap-3">
        {showBack && (
          <TouchableOpacity
            onPress={() => router.back()}
            style={{ backgroundColor: colors.card, borderColor: colors.border }}
            className="h-10 w-10 items-center justify-center rounded-full border"
          >
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </TouchableOpacity>
        )}
        <View className="flex-1">
          <Text variant="heading-lg" style={{ color: colors.text }}>
            {title}
          </Text>
          {subtitle && (
            <Text variant="body-sm" style={{ color: colors.textSecondary }}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      {rightAction}
    </View>
  );
}
