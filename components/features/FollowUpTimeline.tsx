import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "@/components/ui/Text";
import { useTheme } from "@/providers/ThemeProvider";
import type { FollowUp } from "@/types";
import { formatDate } from "@/utils/formatters";

interface FollowUpTimelineProps {
  followUps: FollowUp[];
}

export function FollowUpTimeline({ followUps }: FollowUpTimelineProps) {
  const { colors } = useTheme();

  if (followUps.length === 0) {
    return (
      <View className="items-center py-8">
        <Ionicons name="git-branch-outline" size={40} color={colors.textSecondary} />
        <Text variant="body-md" style={{ color: colors.textSecondary, marginTop: 8 }}>
          No follow-ups scheduled
        </Text>
      </View>
    );
  }

  return (
    <View className="pl-2">
      {followUps.map((item, index) => {
        const isLast = index === followUps.length - 1;
        return (
          <View key={item.id} className="flex-row">
            <View className="mr-4 items-center">
              <View
                style={{
                  backgroundColor: item.completed ? colors.primary : colors.card,
                  borderColor: colors.primary,
                }}
                className="h-4 w-4 rounded-full border-2"
              />
              {!isLast && (
                <View
                  style={{ backgroundColor: colors.border, flex: 1, width: 2, minHeight: 48 }}
                />
              )}
            </View>
            <View className="mb-5 flex-1 pb-1">
              <Text variant="label-md">
                {formatDate(item.next_visit)}
              </Text>
              {item.appointment?.doctor?.name && (
                <Text variant="body-sm" style={{ color: colors.textSecondary }}>
                  Dr. {item.appointment.doctor.name}
                </Text>
              )}
              {item.notes && (
                <Text variant="body-sm" style={{ color: colors.textSecondary, marginTop: 4 }}>
                  {item.notes}
                </Text>
              )}
              <View
                style={{
                  backgroundColor: item.completed ? "#D1FAE5" : "#FEF3C7",
                  alignSelf: "flex-start",
                  marginTop: 6,
                  borderRadius: 12,
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                }}
              >
                <Text
                  variant="label-sm"
                  style={{ color: item.completed ? "#059669" : "#D97706", fontSize: 11 }}
                >
                  {item.completed ? "Completed" : "Pending"}
                </Text>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}
