import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter, useSegments } from "expo-router";
import { authService, storageService } from "@/services";
import { authEvents } from "@/services/auth.events";
import type {
  LoginCredentials,
  Patient,
  RegisterPayload,
  ResetPasswordPayload,
} from "@/types";

interface AuthContextValue {
  patient: Patient | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshPatient: () => Promise<void>;
  setPatient: (patient: Patient) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [patient, setPatientState] = useState<Patient | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  const bootstrap = useCallback(async () => {
    try {
      const token = await storageService.getAccessToken();
      if (token) {
        const cached = await storageService.getPatient();
        if (cached) setPatientState(cached);
        const fresh = await authService.getMe();
        setPatientState(fresh);
      }
    } catch {
      await storageService.clearAuth();
      setPatientState(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  // Handle JWT expiry when refresh token fails
  useEffect(() => {
    return authEvents.onExpired(() => {
      setPatientState(null);
      router.replace("/(auth)/login");
    });
  }, [router]);

  useEffect(() => {
    if (isLoading) return;
    const root = segments[0];
    if (root === undefined || root === "index") return;

    const inAuth = root === "(auth)";
    if (!patient && !inAuth) {
      router.replace("/(auth)/login");
    } else if (patient && inAuth) {
      router.replace("/(app)/(tabs)/home");
    }
  }, [patient, segments, isLoading, router]);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const p = await authService.login(credentials);
    setPatientState(p);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const p = await authService.register(payload);
    setPatientState(p);
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setPatientState(null);
    router.replace("/(auth)/login");
  }, [router]);

  const refreshPatient = useCallback(async () => {
    const p = await authService.getMe();
    setPatientState(p);
  }, []);

  const setPatient = useCallback((p: Patient) => {
    setPatientState(p);
    storageService.setPatient(p);
  }, []);

  const value = useMemo(
    () => ({
      patient,
      isAuthenticated: !!patient,
      isLoading,
      login,
      register,
      logout,
      refreshPatient,
      setPatient,
    }),
    [patient, isLoading, login, register, logout, refreshPatient, setPatient]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthContext must be used within AuthProvider");
  return ctx;
}
