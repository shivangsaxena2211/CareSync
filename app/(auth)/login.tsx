import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { Link } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { Text } from "@/components/ui/Text";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { loginSchema, LoginFormData } from "@/utils/validators";
import { getApiErrorMessage } from "@/utils/apiErrors";
import { APP_NAME, HOSPITAL_NAME, DEMO_CREDENTIALS } from "@/constants";

export default function LoginScreen() {
  const { login, isLoggingIn } = useAuth();
  const [error, setError] = useState("");

  const { control, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: LoginFormData) => {
    setError("");
    try {
      await login(data);
    } catch (e) {
      setError(getApiErrorMessage(e));
    }
  };

  return (
    <LinearGradient colors={["#F0FDFA", "#FFFFFF", "#FFFFFF"]} style={{ flex: 1 }}>
      <SafeScreen edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
            <View className="mb-8 mt-6 items-center">
              <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl bg-primary-600">
                <Ionicons name="medical" size={32} color="#FFFFFF" />
              </View>
              <Text variant="display-md">{APP_NAME}</Text>
              <Text variant="body-md" className="text-neutral-500 mt-1">
                {HOSPITAL_NAME}
              </Text>
            </View>

            <Text variant="heading-lg" className="mb-1">
              Welcome back
            </Text>
            <Text variant="body-md" className="text-neutral-500 mb-6">
              Sign in to manage your appointments
            </Text>

            {error ? (
              <View className="mb-4 rounded-xl bg-danger-50 p-3">
                <Text variant="body-sm" className="text-danger-600">
                  {error}
                </Text>
              </View>
            ) : null}

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Email"
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  leftIcon="mail-outline"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.email?.message}
                  containerClassName="mb-4"
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Password"
                  placeholder="Enter password"
                  secureTextEntry
                  leftIcon="lock-closed-outline"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                  containerClassName="mb-2"
                />
              )}
            />

            <Link href="/(auth)/forgot-password" asChild>
              <TouchableOpacity className="mb-6 self-end">
                <Text variant="label-md" className="text-primary-600">
                  Forgot password?
                </Text>
              </TouchableOpacity>
            </Link>

            <Button
              title="Sign In"
              loading={isLoggingIn}
              onPress={handleSubmit(onSubmit)}
              className="mb-6"
            />

            <View className="flex-row items-center justify-center gap-1">
              <Text variant="body-md" className="text-neutral-500">
                New patient?
              </Text>
              <Link href="/(auth)/register" asChild>
                <TouchableOpacity>
                  <Text variant="label-md" className="text-primary-600">
                    Create account
                  </Text>
                </TouchableOpacity>
              </Link>
            </View>

            <View
              style={{ backgroundColor: "#F0FDFA", marginTop: 24 }}
              className="rounded-xl p-4"
            >
              <Text variant="label-sm" className="text-primary-700 mb-1">
                Demo Login (B.Tech Presentation)
              </Text>
              <Text variant="body-sm" className="text-neutral-600">
                {DEMO_CREDENTIALS.email} / {DEMO_CREDENTIALS.password}
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeScreen>
    </LinearGradient>
  );
}
