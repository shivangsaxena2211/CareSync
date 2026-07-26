import { View, TextInput, TextInputProps, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Text } from "./Text";
import { useTheme } from "@/providers/ThemeProvider";
import { cn } from "@/utils/cn";

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  containerClassName?: string;
}

export function Input({
  label,
  error,
  hint,
  leftIcon,
  containerClassName,
  secureTextEntry,
  style,
  ...props
}: InputProps) {
  const { colors, isDark } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = secureTextEntry;

  return (
    <View className={cn("gap-1.5", containerClassName)}>
      {label && (
        <Text variant="label-md" style={{ color: colors.text }}>
          {label}
        </Text>
      )}
      <View
        style={{
          backgroundColor: colors.input,
          borderColor: error ? "#EF4444" : colors.border,
        }}
        className="flex-row items-center rounded-input border px-3"
      >
        {leftIcon && (
          <Ionicons
            name={leftIcon}
            size={18}
            color={colors.textSecondary}
            style={{ marginRight: 8 }}
          />
        )}
        <TextInput
          placeholderTextColor={colors.textSecondary}
          secureTextEntry={isPassword && !showPassword}
          style={[
            {
              flex: 1,
              paddingVertical: 12,
              fontSize: 15,
              color: colors.text,
            },
            style,
          ]}
          {...props}
        />
        {isPassword && (
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <Text variant="body-sm" className="text-danger-500">
          {error}
        </Text>
      )}
      {!error && hint && (
        <Text variant="body-sm" style={{ color: colors.textSecondary }}>
          {hint}
        </Text>
      )}
    </View>
  );
}
