import { useState } from "react";
import { View, Alert } from "react-native";
import { router } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useAuth } from "@/hooks/useAuth";
import { forgotPasswordSchema, ForgotPasswordFormData } from "@/utils/validators";
import { getApiErrorMessage } from "@/utils/apiErrors";

export default function ForgotPasswordScreen() {
  const { forgotPassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { control, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setLoading(true);
    setError("");
    try {
      const result = await forgotPassword(data.email);
      Alert.alert(
        "Check your email",
        result.message,
        [
          {
            text: result.reset_token ? "Reset Now (Dev)" : "OK",
            onPress: () => {
              if (result.reset_token) {
                router.push({
                  pathname: "/(auth)/reset-password",
                  params: { token: result.reset_token },
                });
              }
            },
          },
        ]
      );
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeScreen edges={["top", "bottom"]}>
      <ScreenHeader
        title="Forgot Password"
        subtitle="We'll send you a reset link"
        showBack
      />

      <Text variant="body-md" className="text-neutral-500 mb-6">
        Enter your registered email address and we'll help you reset your password.
      </Text>

      {error ? (
        <View className="mb-4 rounded-xl bg-danger-50 p-3">
          <Text variant="body-sm" className="text-danger-600">{error}</Text>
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
            containerClassName="mb-6"
          />
        )}
      />

      <Button title="Send Reset Link" loading={loading} onPress={handleSubmit(onSubmit)} />
    </SafeScreen>
  );
}
