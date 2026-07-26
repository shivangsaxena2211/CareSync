import { ScrollView, View, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/StateViews";
import { useAppointment, useCancelAppointment } from "@/hooks/useAppointments";
import { useTheme } from "@/providers/ThemeProvider";
import {
  formatDateTime,
  getStatusConfig,
  formatDate,
} from "@/utils/formatters";
import { getApiErrorMessage } from "@/utils/apiErrors";

export default function AppointmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { data: appointment, isLoading, error, refetch } = useAppointment(id);
  const cancelMutation = useCancelAppointment();

  const handleCancel = () => {
    Alert.alert(
      "Cancel Appointment",
      "Are you sure you want to cancel this appointment?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: async () => {
            await cancelMutation.mutateAsync(id);
            Alert.alert("Cancelled", "Appointment has been cancelled");
            refetch();
          },
        },
      ]
    );
  };

  if (isLoading) return <SafeScreen><ListSkeleton count={3} /></SafeScreen>;
  if (error || !appointment) {
    return (
      <SafeScreen>
        <ScreenHeader title="Appointment Details" showBack />
        <ErrorState
          title="Could not load appointment"
          message={error ? getApiErrorMessage(error) : "Not found"}
          onRetry={refetch}
        />
      </SafeScreen>
    );
  }

  const status = getStatusConfig(appointment.status);
  const canCancel = appointment.status === "scheduled" || appointment.status === "confirmed";

  return (
    <SafeScreen edges={["top", "bottom"]}>
      <ScreenHeader title="Appointment Details" showBack />

      <ScrollView showsVerticalScrollIndicator={false}>
        <Card variant="elevated" className="mb-4">
          <View className="flex-row items-center gap-3">
            <Avatar name={appointment.doctor?.name ?? "Dr"} size={56} />
            <View className="flex-1">
              <Text variant="heading-md">{appointment.doctor?.name ?? "Doctor"}</Text>
              <Text variant="body-sm" style={{ color: colors.primary }}>
                {appointment.doctor?.specialization}
              </Text>
              <Badge label={status.label} color={status.color} bg={status.bg} />
            </View>
          </View>
        </Card>

        <Card className="mb-4">
          {[
            { icon: "calendar-outline" as const, label: "Date & Time", value: formatDateTime(appointment.appointment_date, appointment.appointment_time) },
            { icon: "business-outline" as const, label: "Department", value: appointment.department },
            { icon: "document-text-outline" as const, label: "Reason", value: appointment.reason ?? "—" },
            { icon: "time-outline" as const, label: "Booked on", value: formatDate(appointment.created_at.split("T")[0]) },
          ].map((row) => (
            <View key={row.label} className="mb-4 flex-row gap-3 last:mb-0">
              <View
                style={{ backgroundColor: colors.primaryLight }}
                className="h-10 w-10 items-center justify-center rounded-xl"
              >
                <Ionicons name={row.icon} size={18} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text variant="label-sm" style={{ color: colors.textSecondary }}>{row.label}</Text>
                <Text variant="body-md">{row.value}</Text>
              </View>
            </View>
          ))}
        </Card>

        {canCancel && (
          <Button
            title="Cancel Appointment"
            variant="danger"
            loading={cancelMutation.isPending}
            onPress={handleCancel}
            className="mb-4"
          />
        )}

        <Button
          title="Schedule Follow-up"
          variant="outline"
          onPress={() =>
            router.push({
              pathname: "/(app)/follow-ups",
              params: { appointmentId: appointment.id },
            })
          }
          className="mb-8"
        />
      </ScrollView>
    </SafeScreen>
  );
}
