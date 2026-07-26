import { View, ViewProps } from "react-native";
import { useTheme } from "@/providers/ThemeProvider";
import { cn } from "@/utils/cn";

export interface CardProps extends ViewProps {
  variant?: "default" | "elevated";
  className?: string;
  onPress?: () => void;
}

export function Card({
  variant = "default",
  className,
  children,
  style,
  ...props
}: CardProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: variant === "elevated" ? 4 : 1 },
          shadowOpacity: variant === "elevated" ? 0.12 : 0.06,
          shadowRadius: variant === "elevated" ? 8 : 3,
          elevation: variant === "elevated" ? 4 : 2,
        },
        style,
      ]}
      className={cn("rounded-card border p-4", className)}
      {...props}
    >
      {children}
    </View>
  );
}
