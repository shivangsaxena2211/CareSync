import { TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "@/components/ui/Card";
import { Text } from "@/components/ui/Text";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import type { Doctor } from "@/types";
import { capitalizeDay } from "@/utils/formatters";
import { useTheme } from "@/providers/ThemeProvider";

interface DoctorCardProps {
  doctor: Doctor;
  index?: number;
  onPress?: () => void;
}

export function DoctorCard({
  doctor,
  index = 0,
  onPress,
}: DoctorCardProps) {
  const { colors } = useTheme();

  return (
    <View>
      <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
        <Card className="mb-3">
          <View className="flex-row gap-3">
            <Avatar name={doctor.name} index={index} size={56} />

            <View className="flex-1">
              <Text variant="heading-sm">{doctor.name}</Text>

              <Text
                variant="body-sm"
                style={{ color: colors.primary, marginTop: 2 }}
              >
                {doctor.specialization}
              </Text>

              <Text
                variant="body-sm"
                style={{ color: colors.textSecondary, marginTop: 2 }}
              >
                {doctor.department}
              </Text>

              <View className="mt-2 flex-row flex-wrap gap-1">
                {doctor.available_days.slice(0, 3).map((day) => (
                  <Badge
                    key={day}
                    label={capitalizeDay(day).slice(0, 3)}
                    color={colors.primary}
                    bg={colors.primaryLight}
                  />
                ))}

                {doctor.experience != null && (
                  <Text
                    variant="body-sm"
                    style={{
                      color: colors.textSecondary,
                      marginLeft: 4,
                    }}
                  >
                    · {doctor.experience} yrs exp
                  </Text>
                )}
              </View>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.textSecondary}
            />
          </View>
        </Card>
      </TouchableOpacity>
    </View>
  );
}