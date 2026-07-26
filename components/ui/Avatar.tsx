import { View } from "react-native";
import { Text } from "./Text";
import { ImageWithPlaceholder } from "./ImageWithPlaceholder";
import { getDoctorAvatarUrl } from "@/constants";
import { getInitials } from "@/utils/formatters";
import { useTheme } from "@/providers/ThemeProvider";

interface AvatarProps {
  name: string;
  uri?: string;
  size?: number;
  index?: number;
}

export function Avatar({ name, uri, size = 48, index = 0 }: AvatarProps) {
  const src = uri ?? getDoctorAvatarUrl(name, index);
  return <ImageWithPlaceholder uri={src} name={name} size={size} />;
}

export function PatientAvatar({ name, size = 64 }: { name: string; size?: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.primary,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text variant="heading-md" style={{ color: "#FFFFFF" }}>
        {getInitials(name)}
      </Text>
    </View>
  );
}
