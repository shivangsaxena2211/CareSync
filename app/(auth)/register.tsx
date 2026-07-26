import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { Link } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Text } from "@/components/ui/Text";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { registerSchema, RegisterFormData } from "@/utils/validators";
import { getApiErrorMessage, getFieldErrors } from "@/utils/apiErrors";
import { GENDER_OPTIONS } from "@/constants";

export default function RegisterScreen() {
  const { register, isRegistering } = useAuth();
  const [error, setError] = useState("");

  const { control, handleSubmit, setError: setFieldError, formState: { errors } } =
    useForm<RegisterFormData>({
      resolver: zodResolver(registerSchema),
      defaultValues: {
        patient_id: "",
        full_name: "",
        age: 25,
        gender: "male",
        phone: "",
        email: "",
        password: "",
        confirm_password: "",
        blood_group: "",
        address: "",
        emergency_contact: "",
      },
    });

  const onSubmit = async (data: RegisterFormData) => {
    setError("");
    try {
      const { confirm_password, ...payload } = data;
      await register({ ...payload, age: Number(data.age) });
    } catch (e) {
      const fieldErrors = getFieldErrors(e);
      Object.entries(fieldErrors).forEach(([key, msg]) => {
        setFieldError(key as keyof RegisterFormData, { message: msg });
      });
      setError(getApiErrorMessage(e));
    }
  };

  return (
    <SafeScreen edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <ScreenHeader
            title="Create Account"
            subtitle="Register as a patient at SRMS IMS"
            showBack
          />

          {error ? (
            <View className="mb-4 rounded-xl bg-danger-50 p-3">
              <Text variant="body-sm" className="text-danger-600">{error}</Text>
            </View>
          ) : null}

          {(
            [
              ["patient_id", "Patient ID", "PAT-001", "id-card-outline"],
              ["full_name", "Full Name", "John Doe", "person-outline"],
              ["age", "Age", "35", "calendar-outline"],
              ["phone", "Phone", "9876543210", "call-outline"],
              ["email", "Email", "you@example.com", "mail-outline"],
              ["password", "Password", "Min 8 chars", "lock-closed-outline"],
              ["confirm_password", "Confirm Password", "Repeat password", "lock-closed-outline"],
              ["blood_group", "Blood Group (optional)", "O+", "water-outline"],
              ["address", "Address (optional)", "City, State", "location-outline"],
              ["emergency_contact", "Emergency Contact (optional)", "Phone number", "alert-circle-outline"],
            ] as const
          ).map(([name, label, placeholder, icon]) => (
            <Controller
              key={name}
              control={control}
              name={name}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={label}
                  placeholder={placeholder}
                  leftIcon={icon}
                  value={String(value ?? "")}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry={name.includes("password")}
                  keyboardType={name === "age" || name === "phone" || name === "emergency_contact" ? "numeric" : name === "email" ? "email-address" : "default"}
                  autoCapitalize={name === "email" ? "none" : "sentences"}
                  error={errors[name]?.message}
                  containerClassName="mb-3"
                />
              )}
            />
          ))}

          <Text variant="label-md" className="mb-2 mt-1">Gender</Text>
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

          <Button
            title="Register"
            loading={isRegistering}
            onPress={handleSubmit(onSubmit)}
            className="mb-4 mt-2"
          />

          <View className="mb-8 flex-row items-center justify-center gap-1">
            <Text variant="body-md" className="text-neutral-500">Already registered?</Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity><Text variant="label-md" className="text-primary-600">Sign in</Text></TouchableOpacity>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}
