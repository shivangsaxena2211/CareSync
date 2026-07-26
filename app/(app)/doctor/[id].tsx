import { ScrollView, View, TouchableOpacity } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/StateViews";
import { useDoctor } from "@/hooks/useDoctors";
import { useTheme } from "@/providers/ThemeProvider";
import { capitalizeDay } from "@/utils/formatters";

export default function DoctorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { data: doctor, isLoading, error } = useDoctor(id);

  if (isLoading) return <SafeScreen><ListSkeleton count={3} /></SafeScreen>;
  if (error || !doctor) {
    return (
      <SafeScreen>
        <ErrorState message="Doctor not found" />
      </SafeScreen>
    );
  }

  return (
    <SafeScreen edges={["top", "bottom"]} padded={false}>
      <LinearGradient
        colors={[colors.primary, "#0F766E"]}
        style={{ paddingHorizontal: 20, paddingTop: 56, paddingBottom: 32 }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ backgroundColor: "rgba(255,255,255,0.2)", alignSelf: "flex-start" }}
          className="mb-4 h-10 w-10 items-center justify-center rounded-full"
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>
        <View className="items-center">
          <Avatar name={doctor.name} size={88} />
          <Text variant="heading-lg" style={{ color: "#FFF", marginTop: 12 }}>
            {doctor.name}
          </Text>
          <Text variant="body-md" style={{ color: "#CCFBF1", marginTop: 4 }}>
            {doctor.specialization}
          </Text>
          <Badge
            label={doctor.status === "active" ? "Available" : doctor.status}
            color="#FFFFFF"
            bg="rgba(255,255,255,0.2)"
          />
        </View>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1, backgroundColor: colors.bg }}
        contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <Card className="mb-4">
          <Text variant="heading-sm" className="mb-3">About</Text>
          {[
            { label: "Department", value: doctor.department },
            { label: "Qualification", value: doctor.qualification ?? "—" },
            { label: "Experience", value: doctor.experience ? `${doctor.experience} years` : "—" },
            { label: "Doctor ID", value: doctor.doctor_id },
          ].map((row) => (
            <View key={row.label} className="mb-3 flex-row justify-between">
              <Text variant="body-sm" style={{ color: colors.textSecondary }}>{row.label}</Text>
              <Text variant="label-md">{row.value}</Text>
            </View>
          ))}
        </Card>

        <Card className="mb-4">
          <Text variant="heading-sm" className="mb-3">Schedule</Text>
          <View className="mb-3 flex-row flex-wrap gap-2">
            {doctor.available_days.map((day) => (
              <View
                key={day}
                style={{ backgroundColor: colors.primaryLight }}
                className="rounded-full px-3 py-1.5"
              >
                <Text variant="label-sm" style={{ color: colors.primary }}>
                  {capitalizeDay(day)}
                </Text>
              </View>
            ))}
          </View>
          <View className="flex-row items-center gap-2">
            <Ionicons name="time-outline" size={18} color={colors.primary} />
            <Text variant="body-md">
              {doctor.available_time.start} – {doctor.available_time.end}
            </Text>
          </View>
        </Card>

        <Button
          title="Book Appointment"
          onPress={() =>
            router.push({
              pathname: "/(app)/appointment/book",
              params: { doctorId: doctor.id },
            })
          }
        />
      </ScrollView>
    </SafeScreen>
  );
}
