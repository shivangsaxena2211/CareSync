export * from "./api";
export * from "./auth";
export * from "./appointment";

export type ThemeMode = "light" | "dark" | "system";

export interface AppSettings {
  theme: ThemeMode;
  notificationsEnabled: boolean;
}
