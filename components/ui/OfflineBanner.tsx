import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "@/components/ui/Text";
import { useNetwork } from "@/providers/NetworkProvider";

/** Persistent banner shown when device is offline */
export function OfflineBanner() {
  const { isConnected, isInternetReachable } = useNetwork();
  const offline = !isConnected || isInternetReachable === false;

  if (!offline) return null;

  return (
    <View className="flex-row items-center justify-center gap-2 bg-warning-500 px-4 py-2">
      <Ionicons name="cloud-offline-outline" size={16} color="#FFFFFF" />
      <Text variant="label-sm" style={{ color: "#FFFFFF" }}>
        You are offline — showing cached data
      </Text>
    </View>
  );
}
