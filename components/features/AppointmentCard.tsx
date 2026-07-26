import { TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Card } from "@/components/ui/Card";
import { Text } from "@/components/ui/Text";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import type { Appointment } from "@/types";
import {
  formatDateTime,
  getStatusConfig,
  formatRelativeDate,
} from "@/utils/formatters";
import { useTheme } from "@/providers/ThemeProvider";

interface AppointmentCardProps {
  appointment: Appointment;
  index?: number;
  onPress?: () => void;
}

export function AppointmentCard({
  appointment,
  index = 0,
  onPress,
}: AppointmentCardProps) {
  const { colors } = useTheme();
  const status = getStatusConfig(appointment.status);
  const doctorName = appointment.doctor?.name ?? "Doctor";

  return (
    <View>
      <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
        <Card className="mb-3">
          <View className="flex-row items-start gap-3">
            <Avatar name={doctorName} index={index} size={52} />

            <View className="flex-1">
              <View className="flex-row items-start justify-between">
                <View className="flex-1 pr-2">
                  <Text variant="heading-sm">{doctorName}</Text>

                  <Text
                    variant="body-sm"
                    style={{ color: colors.textSecondary }}
                  >
                    {appointment.department}
                  </Text>
                </View>

                <Badge
                  label={status.label}
                  color={status.color}
                  bg={status.bg}
                />
              </View>

              <View className="mt-3 flex-row items-center gap-4">
                <View className="flex-row items-center gap-1.5">
                  <Ionicons
                    name="calendar-outline"
                    size={14}
                    color={colors.primary}
                  />

                  <Text
                    variant="body-sm"
                    style={{ color: colors.textSecondary }}
                  >
                    {formatRelativeDate(appointment.appointment_date)}
                  </Text>
                </View>

                <View className="flex-row items-center gap-1.5">
                  <Ionicons
                    name="time-outline"
                    size={14}
                    color={colors.primary}
                  />

                  <Text
                    variant="body-sm"
                    style={{ color: colors.textSecondary }}
                  >
                    {appointment.appointment_time}
                  </Text>
                </View>
              </View>

              {appointment.reason && (
                <Text
                  variant="body-sm"
                  numberOfLines={1}
                  style={{
                    color: colors.textSecondary,
                    marginTop: 8,
                  }}
                >
                  {appointment.reason}
                </Text>
              )}
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    </View>
  );
}

export function AppointmentCardCompact({
  appointment,
  onPress,
}: AppointmentCardProps) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress}>
      <Card variant="elevated" className="mb-2">
        <Text variant="label-md">
          {appointment.doctor?.name ?? "Doctor"}
        </Text>

        <Text
          variant="body-sm"
          style={{
            color: colors.textSecondary,
            marginTop: 4,
          }}
        >
          {formatDateTime(
            appointment.appointment_date,
            appointment.appointment_time
          )}
        </Text>
      </Card>
    </TouchableOpacity>
  );
}