import { View, ViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/providers/ThemeProvider";
import { cn } from "@/utils/cn";

interface SafeScreenProps extends ViewProps {
  edges?: ("top" | "bottom" | "left" | "right")[];
  padded?: boolean;
  className?: string;
}

export function SafeScreen({
  children,
  edges = ["top"],
  padded = true,
  className,
  style,
  ...props
}: SafeScreenProps) {
  const { colors } = useTheme();

  return (
    <SafeAreaView
      edges={edges}
      style={[{ flex: 1, backgroundColor: colors.bg }, style]}
      className={className}
      {...props}
    >
      <View className={cn("flex-1", padded && "px-5")}>{children}</View>
    </SafeAreaView>
  );
}
