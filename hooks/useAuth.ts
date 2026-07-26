import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constants";
import { authService } from "@/services";
import { useAuthContext } from "@/providers/AuthProvider";
import type { LoginCredentials, RegisterPayload, ResetPasswordPayload } from "@/types";

export function useAuth() {
  const ctx = useAuthContext();
  const queryClient = useQueryClient();

  const loginMutation = useMutation({
    mutationFn: (c: LoginCredentials) => authService.login(c),
    onSuccess: (patient) => {
      queryClient.setQueryData(QUERY_KEYS.auth.me, patient);
    },
  });

  const registerMutation = useMutation({
    mutationFn: (p: RegisterPayload) => authService.register(p),
    onSuccess: (patient) => {
      queryClient.setQueryData(QUERY_KEYS.auth.me, patient);
    },
  });

  const forgotMutation = useMutation({
    mutationFn: (email: string) => authService.forgotPassword(email),
  });

  const resetMutation = useMutation({
    mutationFn: (p: ResetPasswordPayload) => authService.resetPassword(p),
  });

  return {
    ...ctx,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    forgotPassword: forgotMutation.mutateAsync,
    resetPassword: resetMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    loginError: loginMutation.error,
    registerError: registerMutation.error,
  };
}
