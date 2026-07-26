import { ScrollView, TouchableOpacity, View, Alert } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { PatientAvatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { useAuthContext } from "@/providers/AuthProvider";
import { useTheme } from "@/providers/ThemeProvider";

const MENU_ITEMS = [
  { icon: "create-outline" as const, label: "Edit Profile", route: "/(app)/settings?tab=profile" },
  { icon: "settings-outline" as const, label: "Settings", route: "/(app)/settings" },
  { icon: "git-branch-outline" as const, label: "Follow-ups", route: "/(app)/follow-ups" },
  { icon: "time-outline" as const, label: "Appointment History", route: "/(app)/appointment/history" },
];

export default function ProfileScreen() {
  const { patient, logout } = useAuthContext();
  const { colors } = useTheme();

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", style: "destructive", onPress: () => logout() },
    ]);
  };

  const infoRows = [
    { label: "Patient ID", value: patient?.patient_id },
    { label: "Email", value: patient?.email },
    { label: "Phone", value: patient?.phone },
    { label: "Age / Gender", value: `${patient?.age} · ${patient?.gender}` },
    { label: "Blood Group", value: patient?.blood_group ?? "—" },
    { label: "Emergency", value: patient?.emergency_contact ?? "—" },
  ];

  return (
    <SafeScreen edges={["top"]}>
      <ScreenHeader title="Profile" subtitle="Your patient information" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="mb-6 items-center">
          <PatientAvatar name={patient?.full_name ?? "P"} size={80} />
          <Text variant="heading-md" className="mt-3">
            {patient?.full_name}
          </Text>
          <Text variant="body-sm" style={{ color: colors.textSecondary }}>
            {patient?.email}
          </Text>
        </View>

        <Card className="mb-4">
          {infoRows.map((row, i) => (
            <View
              key={row.label}
              className={`flex-row justify-between py-3 ${i < infoRows.length - 1 ? "border-b border-neutral-100" : ""}`}
              style={{ borderColor: colors.border }}
            >
              <Text variant="body-sm" style={{ color: colors.textSecondary }}>
                {row.label}
              </Text>
              <Text variant="label-md" style={{ maxWidth: "60%", textAlign: "right" }}>
                {row.value}
              </Text>
            </View>
          ))}
        </Card>

        {patient?.address && (
          <Card className="mb-4">
            <Text variant="label-md" className="mb-1">Address</Text>
            <Text variant="body-md" style={{ color: colors.textSecondary }}>
              {patient.address}
            </Text>
          </Card>
        )}

        <Card className="mb-6">
          {MENU_ITEMS.map((item, i) => (
            <TouchableOpacity
              key={item.label}
              onPress={() => router.push(item.route as never)}
              className={`flex-row items-center py-4 ${i < MENU_ITEMS.length - 1 ? "border-b" : ""}`}
              style={{ borderColor: colors.border }}
            >
              <View
                style={{ backgroundColor: colors.primaryLight }}
                className="mr-3 h-9 w-9 items-center justify-center rounded-lg"
              >
                <Ionicons name={item.icon} size={18} color={colors.primary} />
              </View>
              <Text variant="label-md" className="flex-1">{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          ))}
        </Card>

        <Button title="Logout" variant="outline" onPress={handleLogout} className="mb-8" />
      </ScrollView>
    </SafeScreen>
  );
}
