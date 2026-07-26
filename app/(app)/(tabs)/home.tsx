import { ScrollView, TouchableOpacity, View, RefreshControl } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { Text } from "@/components/ui/Text";
import { Button } from "@/components/ui/Button";
import { PatientAvatar } from "@/components/ui/Avatar";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { AppointmentCardCompact } from "@/components/features/AppointmentCard";
import { FollowUpTimeline } from "@/components/features/FollowUpTimeline";
import { useAuthContext } from "@/providers/AuthProvider";
import { useTheme } from "@/providers/ThemeProvider";
import { useAppointments } from "@/hooks/useAppointments";
import { useFollowUps } from "@/hooks/useFollowUps";
import { useUnreadCount } from "@/hooks/useNotifications";
import { isUpcomingAppointment } from "@/utils/formatters";
import { HOSPITAL_NAME } from "@/constants";

const QUICK_ACTIONS = [
  { icon: "calendar-outline" as const, label: "Book", route: "/(app)/appointment/book" },
  { icon: "time-outline" as const, label: "History", route: "/(app)/appointment/history" },
  { icon: "git-branch-outline" as const, label: "Follow-ups", route: "/(app)/follow-ups" },
  { icon: "notifications-outline" as const, label: "Alerts", route: "/(app)/(tabs)/notifications" },
];

export default function HomeScreen() {
  const { patient } = useAuthContext();
  const { colors } = useTheme();
  const unread = useUnreadCount();

  const {
    data: apptData,
    isLoading: apptLoading,
    refetch: refetchAppt,
    isRefetching,
  } = useAppointments();

  const { data: followData, refetch: refetchFollow } = useFollowUps({ completed: false });

  const appointments = apptData?.pages.flatMap((p) => p.items) ?? [];
  const upcoming = appointments
    .filter((a) => isUpcomingAppointment(a.appointment_date, a.status))
    .slice(0, 3);
  const followUps = followData?.pages.flatMap((p) => p.items).slice(0, 3) ?? [];

  const onRefresh = () => {
    refetchAppt();
    refetchFollow();
  };

  return (
    <SafeScreen edges={["top"]} padded={false}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <LinearGradient
          colors={[colors.primary, "#0F766E"]}
          style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 28, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 }}
        >
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text variant="body-sm" style={{ color: "#CCFBF1" }}>
                {HOSPITAL_NAME}
              </Text>
              <Text variant="heading-lg" style={{ color: "#FFFFFF", marginTop: 4 }}>
                Hello, {patient?.full_name?.split(" ")[0] ?? "Patient"}
              </Text>
              <Text variant="body-sm" style={{ color: "#99F6E4", marginTop: 2 }}>
                ID: {patient?.patient_id}
              </Text>
            </View>
            <PatientAvatar name={patient?.full_name ?? "P"} size={52} />
          </View>

          {unread > 0 && (
            <TouchableOpacity
              onPress={() => router.push("/(app)/(tabs)/notifications")}
              style={{ backgroundColor: "rgba(255,255,255,0.15)", marginTop: 16 }}
              className="flex-row items-center gap-2 rounded-xl px-4 py-3"
            >
              <Ionicons name="notifications" size={18} color="#FFFFFF" />
              <Text variant="label-md" style={{ color: "#FFFFFF" }}>
                {unread} unread notification{unread > 1 ? "s" : ""}
              </Text>
            </TouchableOpacity>
          )}
        </LinearGradient>

        <View className="px-5">
          <Text variant="heading-sm" className="mb-3 mt-5">
            Quick Actions
          </Text>
          <View className="mb-6 flex-row justify-between">
            {QUICK_ACTIONS.map((action, i) => (
              <Animated.View key={action.label} entering={FadeInDown.delay(i * 80)}>
                <TouchableOpacity
                  onPress={() => router.push(action.route as never)}
                  style={{ backgroundColor: colors.card, borderColor: colors.border }}
                  className="w-[72px] items-center rounded-2xl border py-4"
                >
                  <View
                    style={{ backgroundColor: colors.primaryLight }}
                    className="mb-2 h-10 w-10 items-center justify-center rounded-xl"
                  >
                    <Ionicons name={action.icon} size={22} color={colors.primary} />
                  </View>
                  <Text variant="label-sm">{action.label}</Text>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>

          <View className="mb-3 flex-row items-center justify-between">
            <Text variant="heading-sm">Upcoming Visits</Text>
            <TouchableOpacity onPress={() => router.push("/(app)/(tabs)/appointments")}>
              <Text variant="label-md" className="text-primary-600">See all</Text>
            </TouchableOpacity>
          </View>

          {apptLoading ? (
            <ListSkeleton count={2} />
          ) : upcoming.length === 0 ? (
            <View
              style={{ backgroundColor: colors.card, borderColor: colors.border }}
              className="mb-6 items-center rounded-2xl border p-6"
            >
              <Ionicons name="calendar-outline" size={36} color={colors.textSecondary} />
              <Text variant="body-md" style={{ color: colors.textSecondary, marginTop: 8 }}>
                No upcoming appointments
              </Text>
              <Button
                title="Book Now"
                size="sm"
                className="mt-4"
                onPress={() => router.push("/(app)/appointment/book")}
              />
            </View>
          ) : (
            upcoming.map((appt) => (
              <AppointmentCardCompact
                key={appt.id}
                appointment={appt}
                onPress={() => router.push(`/(app)/appointment/${appt.id}`)}
              />
            ))
          )}

          <View className="mb-3 mt-4 flex-row items-center justify-between">
            <Text variant="heading-sm">Follow-up Tracker</Text>
            <TouchableOpacity onPress={() => router.push("/(app)/follow-ups")}>
              <Text variant="label-md" className="text-primary-600">View all</Text>
            </TouchableOpacity>
          </View>
          <FollowUpTimeline followUps={followUps} />
        </View>
      </ScrollView>
    </SafeScreen>
  );
}
