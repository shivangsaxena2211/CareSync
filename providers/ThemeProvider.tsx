import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useColorScheme } from "react-native";
import { storageService } from "@/services";
import type { ThemeMode } from "@/types";

interface ThemeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
  colors: typeof lightColors;
}

const lightColors = {
  bg: "#F8FAFC",
  card: "#FFFFFF",
  text: "#0F172A",
  textSecondary: "#64748B",
  border: "#E2E8F0",
  primary: "#0D9488",
  primaryLight: "#CCFBF1",
  tabBar: "#FFFFFF",
  input: "#FFFFFF",
  skeleton: "#E2E8F0",
};

const darkColors = {
  bg: "#0F172A",
  card: "#1E293B",
  text: "#F8FAFC",
  textSecondary: "#94A3B8",
  border: "#334155",
  primary: "#2DD4BF",
  primaryLight: "#134E4A",
  tabBar: "#1E293B",
  input: "#1E293B",
  skeleton: "#334155",
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>("system");

  useEffect(() => {
    storageService.getThemeMode().then(setModeState);
  }, []);

  const setMode = useCallback(async (m: ThemeMode) => {
    setModeState(m);
    await storageService.setThemeMode(m);
  }, []);

  const isDark =
    mode === "dark" || (mode === "system" && systemScheme === "dark");

  const colors = isDark ? darkColors : lightColors;

  const value = useMemo(
    () => ({ mode, isDark, setMode, colors }),
    [mode, isDark, setMode, colors]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
