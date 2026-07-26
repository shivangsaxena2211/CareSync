/**
 * Local appointment reminder scheduling via Expo Notifications.
 * Schedules a push notification 1 hour before the appointment.
 */
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { NOTIFICATION_CHANNELS } from "@/constants";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const notificationScheduler = {
  /** Request OS notification permissions */
  async requestPermissions(): Promise<boolean> {
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === "granted") return true;

    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== "granted") return false;

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync(
        NOTIFICATION_CHANNELS.APPOINTMENT_REMINDERS,
        {
          name: "Appointment Reminders",
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#0D9488",
        }
      );
    }
    return true;
  },

  /** Schedule reminder 1 hour before appointment */
  async scheduleAppointmentReminder(params: {
    appointmentId: string;
    doctorName: string;
    date: string;
    time: string;
  }): Promise<string | null> {
    const granted = await this.requestPermissions();
    if (!granted) return null;

    const apptDate = new Date(`${params.date}T${params.time}:00`);
    const triggerDate = new Date(apptDate.getTime() - 60 * 60 * 1000);

    if (triggerDate <= new Date()) return null;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Appointment Reminder",
        body: `Your visit with ${params.doctorName} is in 1 hour (${params.time}).`,
        data: { appointmentId: params.appointmentId, type: "appointment_reminder" },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: NOTIFICATION_CHANNELS.APPOINTMENT_REMINDERS,
      },
    });

    return id;
  },

  /** Cancel a scheduled reminder */
  async cancelReminder(notificationId: string): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  },

  /** Cancel all scheduled reminders */
  async cancelAll(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  },
};
