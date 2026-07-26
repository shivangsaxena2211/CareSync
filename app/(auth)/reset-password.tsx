import { useState } from "react";
import { View, Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SafeScreen } from "@/components/ui/SafeScreen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useAuth } from "@/hooks/useAuth";
import { resetPasswordSchema, ResetPasswordFormData } from "@/utils/validators";
import { getApiErrorMessage } from "@/utils/apiErrors";

export default function ResetPasswordScreen() {
  const { token: paramToken } = useLocalSearchParams<{ token?: string }>();
  const { resetPassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { control, handleSubmit, formState: { errors } } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: paramToken ?? "", password: "", confirm_password: "" },
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    setLoading(true);
    setError("");
    try {
      await resetPassword({ token: data.token, password: data.password });
      Alert.alert("Success", "Password reset successfully", [
        { text: "Sign In", onPress: () => router.replace("/(auth)/login") },
      ]);
    } catch (e) {
      setError(getApiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeScreen edges={["top", "bottom"]}>
      <ScreenHeader title="Reset Password" subtitle="Enter your new password" showBack />

      {error ? (
        <View className="mb-4 rounded-xl bg-danger-50 p-3">
          <Text variant="body-sm" className="text-danger-600">{error}</Text>
        </View>
      ) : null}

      <Controller
        control={control}
        name="token"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Reset Token"
            placeholder="Paste reset token"
            leftIcon="key-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.token?.message}
            containerClassName="mb-3"
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="New Password"
            secureTextEntry
            leftIcon="lock-closed-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
            containerClassName="mb-3"
          />
        )}
      />

      <Controller
        control={control}
        name="confirm_password"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Confirm Password"
            secureTextEntry
            leftIcon="lock-closed-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.confirm_password?.message}
            containerClassName="mb-6"
          />
        )}
      />

      <Button title="Reset Password" loading={loading} onPress={handleSubmit(onSubmit)} />
    </SafeScreen>
  );
}
