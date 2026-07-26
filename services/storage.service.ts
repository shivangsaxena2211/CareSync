import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { STORAGE_KEYS } from "@/constants";
import type { Patient, ThemeMode, AppSettings } from "@/types";

const secureOptions: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED,
};

export const storageService = {
  async getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync(STORAGE_KEYS.ACCESS_TOKEN, secureOptions);
  },

  async getRefreshToken(): Promise<string | null> {
    return SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN, secureOptions);
  },

  async setTokens(accessToken: string, refreshToken: string): Promise<void> {
    await Promise.all([
      SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN, accessToken, secureOptions),
      SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, refreshToken, secureOptions),
    ]);
  },

  async clearAuth(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(STORAGE_KEYS.ACCESS_TOKEN, secureOptions),
      SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN, secureOptions),
      AsyncStorage.removeItem(STORAGE_KEYS.PATIENT_PROFILE),
    ]);
  },

  async getPatient(): Promise<Patient | null> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.PATIENT_PROFILE);
    return raw ? (JSON.parse(raw) as Patient) : null;
  },

  async setPatient(patient: Patient): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.PATIENT_PROFILE, JSON.stringify(patient));
  },

  async getThemeMode(): Promise<ThemeMode> {
    const mode = await AsyncStorage.getItem(STORAGE_KEYS.THEME_MODE);
    return (mode as ThemeMode) ?? "system";
  },

  async setThemeMode(mode: ThemeMode): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, mode);
  },

  async getSettings(): Promise<AppSettings> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    return raw
      ? (JSON.parse(raw) as AppSettings)
      : { theme: "system", notificationsEnabled: true };
  },

  async setSettings(settings: AppSettings): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  },
};
