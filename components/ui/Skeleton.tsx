import { View } from "react-native";
import { useTheme } from "@/providers/ThemeProvider";
import { cn } from "@/utils/cn";

interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  className?: string;
  rounded?: "sm" | "md" | "lg" | "full";
}

export function Skeleton({
  width = "100%",
  height = 16,
  className,
  rounded = "md",
}: SkeletonProps) {
  const { colors } = useTheme();

  const radius = { sm: 4, md: 8, lg: 12, full: 9999 }[rounded];

  return (
    <View
      style={{
        width,
        height,
        borderRadius: radius,
        backgroundColor: colors.skeleton,
      }}
      className={className}
    />
  );
}

export function CardSkeleton() {
  const { colors } = useTheme();

  return (
    <View
      style={{ backgroundColor: colors.card, borderColor: colors.border }}
      className="mb-3 rounded-card border p-4"
    >
      <View className="flex-row items-center gap-3">
        <Skeleton width={48} height={48} rounded="full" />
        <View className="flex-1 gap-2">
          <Skeleton height={14} width="70%" />
          <Skeleton height={12} width="50%" />
        </View>
      </View>

      <View className="mt-3 gap-2">
        <Skeleton height={12} />
        <Skeleton height={12} width="80%" />
      </View>
    </View>
  );
}

export function ListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </View>
  );
}