import { TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInLeft } from "react-native-reanimated";
import { Text } from "@/components/ui/Text";
import { useTheme } from "@/providers/ThemeProvider";
import type { Notification } from "@/types";
import { formatDate } from "@/utils/formatters";

interface NotificationItemProps {
  notification: Notification;
  index?: number;
  onPress?: () => void;
}

export function NotificationItem({ notification, index = 0, onPress }: NotificationItemProps) {
  const { colors } = useTheme();

  return (
    <Animated.View entering={FadeInLeft.delay(index * 50).duration(300)}>
      <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
        <View
          style={{
            backgroundColor: notification.read ? colors.card : colors.primaryLight,
            borderColor: colors.border,
          }}
          className="mb-2 flex-row gap-3 rounded-xl border p-4"
        >
          <View
            style={{ backgroundColor: notification.read ? colors.border : colors.primary }}
            className="h-10 w-10 items-center justify-center rounded-full"
          >
            <Ionicons
              name="notifications"
              size={18}
              color={notification.read ? colors.textSecondary : "#FFFFFF"}
            />
          </View>
          <View className="flex-1">
            <View className="flex-row items-start justify-between">
              <Text variant="label-md" style={{ flex: 1, fontWeight: notification.read ? "400" : "600" }}>
                {notification.title}
              </Text>
              {!notification.read && (
                <View className="ml-2 h-2 w-2 rounded-full bg-primary-500" />
              )}
            </View>
            <Text
              variant="body-sm"
              numberOfLines={2}
              style={{ color: colors.textSecondary, marginTop: 4 }}
            >
              {notification.body}
            </Text>
            <Text variant="body-sm" style={{ color: colors.textSecondary, marginTop: 6, fontSize: 11 }}>
              {formatDate(notification.created_at.split("T")[0])}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
