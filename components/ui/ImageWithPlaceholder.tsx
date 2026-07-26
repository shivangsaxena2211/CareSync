import { useState } from "react";
import {
  Image,
  ImageProps,
  View,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getInitials } from "@/utils/formatters";
import { useTheme } from "@/providers/ThemeProvider";

interface ImageWithPlaceholderProps extends Omit<ImageProps, "source"> {
  uri?: string;
  name?: string;
  size?: number;
  fallbackColor?: string;
}

/**
 * Image with loading spinner and initials fallback
 * when remote avatar fails to load.
 */
export function ImageWithPlaceholder({
  uri,
  name = "?",
  size = 48,
  fallbackColor,
  style,
  ...props
}: ImageWithPlaceholderProps) {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(!!uri);
  const [error, setError] = useState(false);
  const bg = fallbackColor ?? colors.primaryLight;

  if (!uri || error) {
    return (
      <View
        style={[
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: bg,
            alignItems: "center",
            justifyContent: "center",
          },
          style,
        ]}
      >
        <Ionicons name="person" size={size * 0.45} color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2, overflow: "hidden" }, style]}>
      {loading && (
        <View
          style={{
            position: "absolute",
            inset: 0,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: bg,
          }}
        >
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      )}
      <Image
        source={{ uri }}
        style={{ width: size, height: size }}
        onLoadEnd={() => setLoading(false)}
        onError={() => {
          setLoading(false);
          setError(true);
        }}
        {...props}
      />
    </View>
  );
}
