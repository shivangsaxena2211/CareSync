import { View, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "./Text";
import { Button } from "./Button";
import { useTheme } from "@/providers/ThemeProvider";
import { cn } from "@/utils/cn";

export function LoadingState({ message = "Loading..." }: { message?: string }) {
  const { colors } = useTheme();
  return (
    <View className="flex-1 items-center justify-center gap-3 p-6">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text variant="body-md" style={{ color: colors.textSecondary }}>
        {message}
      </Text>
    </View>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message = "Please try again.",
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View className="flex-1 items-center justify-center gap-4 p-6">
      <Ionicons name="alert-circle-outline" size={48} color={colors.textSecondary} />
      <Text variant="heading-sm" style={{ color: colors.text }}>
        {title}
      </Text>
      <Text variant="body-md" style={{ color: colors.textSecondary, textAlign: "center" }}>
        {message}
      </Text>
      {onRetry && (
        <Button title="Retry" variant="outline" size="sm" onPress={onRetry} />
      )}
    </View>
  );
}

export function EmptyState({
  title,
  message,
  icon,
  children,
  className,
}: {
  title: string;
  message?: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  const { colors } = useTheme();
  return (
    <View className={cn("flex-1 items-center justify-center gap-3 p-6", className)}>
      {icon}
      <Text variant="heading-sm" style={{ color: colors.text }}>
        {title}
      </Text>
      {message && (
        <Text variant="body-md" style={{ color: colors.textSecondary, textAlign: "center" }}>
          {message}
        </Text>
      )}
      {children}
    </View>
  );
}
