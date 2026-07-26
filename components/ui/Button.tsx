import { TouchableOpacity, TouchableOpacityProps, ActivityIndicator, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Text } from "./Text";
import { cn } from "@/utils/cn";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  className?: string;
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-10 px-5",
  md: "h-12 px-6",
  lg: "h-14 px-8",
};

export function Button({
  title,
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  leftIcon,
  className,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  if (variant === "primary") {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        disabled={isDisabled}
        {...props}
      >
        <LinearGradient
          colors={
            isDisabled
              ? ["#94A3B8", "#64748B"]
              : ["#2DD4BF", "#0D9488"]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          className={cn(
            "flex-row items-center justify-center rounded-full shadow-md",
            sizeStyles[size],
            isDisabled && "opacity-70",
            className
          )}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <View className="flex-row items-center justify-center gap-2">
              {leftIcon}
              <Text
                variant="label-md"
                style={{
                  color: "#FFFFFF",
                  fontWeight: "700",
                }}
              >
                {title}
              </Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  const variantClass: Record<Exclude<ButtonVariant, "primary">, string> = {
    secondary: "bg-secondary-600",
    outline: "border border-primary-600 bg-transparent",
    ghost: "bg-transparent",
    danger: "bg-danger-500",
  };

  const textColor: Record<Exclude<ButtonVariant, "primary">, string> = {
    secondary: "text-white",
    outline: "text-primary-600",
    ghost: "text-primary-600",
    danger: "text-white",
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      disabled={isDisabled}
      className={cn(
        "flex-row items-center justify-center rounded-full shadow-md",
        variantClass[variant],
        sizeStyles[size],
        isDisabled && "opacity-70",
        className
      )}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "outline" ? "#0D9488" : "#FFFFFF"}
        />
      ) : (
        <View className="flex-row items-center justify-center gap-2">
          {leftIcon}
          <Text
            variant="label-md"
            className={textColor[variant]}
            style={{ fontWeight: "700" }}
          >
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}