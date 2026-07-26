import { View } from "react-native";
import { Text } from "./Text";

interface BadgeProps {
  label: string;
  color?: string;
  bg?: string;
}

export function Badge({ label, color = "#0D9488", bg = "#CCFBF1" }: BadgeProps) {
  return (
    <View style={{ backgroundColor: bg }} className="self-start rounded-full px-2.5 py-1">
      <Text variant="label-sm" style={{ color, fontSize: 11 }}>
        {label}
      </Text>
    </View>
  );
}
