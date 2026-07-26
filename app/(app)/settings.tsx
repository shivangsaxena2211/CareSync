import { useState } from "react";
import {
  ScrollView,
  View,
  Alert,
  TouchableOpacity,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { useAuthContext } from "@/providers/AuthProvider";
import { useTheme } from "@/providers/ThemeProvider";
import { useUpdateProfile } from "@/hooks/useProfile";
import { profileSchema, ProfileFormData } from "@/utils/validators";
import { getApiErrorMessage } from "@/utils/apiErrors";
import { GENDER_OPTIONS, BLOOD_GROUPS } from "@/constants";
import type { ThemeMode } from "@/types";

export default function SettingsScreen() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const { patient } = useAuthContext();
  const { mode, setMode, colors, isDark } = useTheme();
  const updateProfile = useUpdateProfile();
  const [error, setError] = useState("");

  const { control, handleSubmit, formState: { errors } } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: patient?.full_name ?? "",
      age: patient?.age ?? 25,
      gender: (patient?.gender as "male" | "female" | "other") ?? "male",
      phone: patient?.phone ?? "",
      email: patient?.email ?? "",
      blood_group: patient?.blood_group ?? "",
      address: patient?.address ?? "",
      emergency_contact: patient?.emergency_contact ?? "",
    },
  });

  const onSave = async (data: ProfileFormData) => {
    setError("");
    try {
      await updateProfile.mutateAsync(data);
      Alert.alert("Saved", "Profile updated successfully");
    } catch (e) {
      setError(getApiErrorMessage(e));
    }
  };

  const themeOptions: { label: string; value: ThemeMode; icon: keyof typeof Ionicons.glyphMap }[] = [
    { label: "Light", value: "light", icon: "sunny-outline" },
    { label: "Dark", value: "dark", icon: "moon-outline" },
    { label: "System", value: "system", icon: "phone-portrait-outline" },
  ];

  return (
    <SafeScreen edges={["top", "bottom"]}>
      <ScreenHeader
        title="Settings"
        subtitle="Preferences & profile"
        showBack
        rightAction={
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text variant="heading-sm" className="mb-3">Appearance</Text>
        <Card className="mb-6">
          <View className="flex-row gap-2">
            {themeOptions.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                onPress={() => setMode(opt.value)}
                style={{
                  flex: 1,
                  backgroundColor: mode === opt.value ? colors.primaryLight : colors.bg,
                  borderColor: mode === opt.value ? colors.primary : colors.border,
                }}
                className="items-center rounded-xl border py-3"
              >
                <Ionicons
                  name={opt.icon}
                  size={22}
                  color={mode === opt.value ? colors.primary : colors.textSecondary}
                />
                <Text variant="label-sm" className="mt-1">{opt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Text variant="heading-sm" className="mb-3">Edit Profile</Text>

        {error ? (
          <View className="mb-4 rounded-xl bg-danger-50 p-3">
            <Text variant="body-sm" className="text-danger-600">{error}</Text>
          </View>
        ) : null}

        {(
          [
            ["full_name", "Full Name"],
            ["age", "Age"],
            ["phone", "Phone"],
            ["email", "Email"],
            ["address", "Address"],
            ["emergency_contact", "Emergency Contact"],
          ] as const
        ).map(([name, label]) => (
          <Controller
            key={name}
            control={control}
            name={name}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={label}
                value={String(value ?? "")}
                onChangeText={onChange}
                onBlur={onBlur}
                keyboardType={name === "age" || name === "phone" || name === "emergency_contact" ? "numeric" : name === "email" ? "email-address" : "default"}
                error={errors[name]?.message}
                containerClassName="mb-3"
              />
            )}
          />
        ))}

        <Text variant="label-md" className="mb-2">Gender</Text>
        <View className="mb-4 flex-row gap-2">
          {GENDER_OPTIONS.map((g) => (
            <Controller
              key={g.value}
              control={control}
              name="gender"
              render={({ field: { onChange, value } }) => (
                <TouchableOpacity
                  onPress={() => onChange(g.value)}
                  className={`rounded-full border px-4 py-2 ${value === g.value ? "border-primary-600 bg-primary-50" : "border-neutral-200"}`}
                >
                  <Text variant="label-sm">{g.label}</Text>
                </TouchableOpacity>
              )}
            />
          ))}
        </View>

        <Text variant="label-md" className="mb-2">Blood Group</Text>
        <View className="mb-6 flex-row flex-wrap gap-2">
          {BLOOD_GROUPS.map((bg) => (
            <Controller
              key={bg}
              control={control}
              name="blood_group"
              render={({ field: { onChange, value } }) => (
                <TouchableOpacity
                  onPress={() => onChange(bg)}
                  className={`rounded-full border px-3 py-1.5 ${value === bg ? "border-primary-600 bg-primary-50" : "border-neutral-200"}`}
                >
                  <Text variant="label-sm">{bg}</Text>
                </TouchableOpacity>
              )}
            />
          ))}
        </View>

        <Button
          title="Save Changes"
          loading={updateProfile.isPending}
          onPress={handleSubmit(onSave)}
          className="mb-8"
        />
      </ScrollView>
    </SafeScreen>
  );
}
