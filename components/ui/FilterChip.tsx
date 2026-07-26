import { TouchableOpacity, View } from "react-native";
import { Text } from "./Text";
import { useTheme } from "@/providers/ThemeProvider";
import { cn } from "@/utils/cn";

interface FilterChipProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
}

export function FilterChip({ label, active, onPress }: FilterChipProps) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <View
        style={{
          backgroundColor: active ? colors.primary : colors.card,
          borderColor: active ? colors.primary : colors.border,
        }}
        className={cn("mr-2 rounded-full border px-4 py-2")}
      >
        <Text
          variant="label-sm"
          style={{ color: active ? "#FFFFFF" : colors.textSecondary }}
        >
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
