import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const SETTINGS_KEY = 'notification_settings';

interface NotificationSettings {
  enabled: boolean;
  morningReminders: boolean;
  eveningReminders: boolean;
  streakReminders: boolean;
  motivationalMessages: boolean;
  morningTime: string;
  eveningTime: string;
  quietHoursStart: string;
  quietHoursEnd: string;
}

const DEFAULT_SETTINGS: NotificationSettings = {
  enabled: false,
  morningReminders: true,
  eveningReminders: true,
  streakReminders: true,
  motivationalMessages: true,
  morningTime: '07:30',
  eveningTime: '19:30',
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
};

const REMINDER_TYPES = new Set([
  'morning_reminder',
  'evening_reminder',
  'streak_motivation',
]);

class EnhancedNotificationService {
  private settings: NotificationSettings = { ...DEFAULT_SETTINGS };
  private isInitialized = false;
  private initialization: Promise<void> | null = null;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    if (!this.initialization) {
      this.initialization = this.initializeService();
    }

    try {
      await this.initialization;
    } finally {
      this.initialization = null;
    }
  }

  private async initializeService(): Promise<void> {
    await this.loadSettings();

    if (Platform.OS === 'web') {
      this.isInitialized = true;
      return;
    }

    Notifications.setNotificationHandler({
      handleNotification: async () => {
        const showNotification = !this.isQuietHours();
        return {
          shouldShowAlert: showNotification,
          shouldShowBanner: showNotification,
          shouldShowList: showNotification,
          shouldPlaySound: showNotification,
          shouldSetBadge: false,
        };
      },
    });

    await this.setupAndroidChannel();

    const { granted } = await Notifications.getPermissionsAsync();
    if (this.settings.enabled && granted) {
      await this.scheduleDailyRemindersInternal();
    } else {
      await this.cancelReminderNotifications();
    }

    this.isInitialized = true;
  }

  private async setupAndroidChannel(): Promise<void> {
    if (Platform.OS !== 'android') return;

    await Notifications.setNotificationChannelAsync('habit-reminders', {
      name: 'Habit Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#DC2626',
      sound: 'default',
    });
    await Notifications.setNotificationChannelAsync('habit-streaks', {
      name: 'Streak Alerts',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: 'default',
    });
  }

  private async loadSettings(): Promise<void> {
    const settingsJson = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!settingsJson) {
      this.settings = { ...DEFAULT_SETTINGS };
      return;
    }

    const savedSettings: unknown = JSON.parse(settingsJson);
    if (!savedSettings || typeof savedSettings !== 'object' || Array.isArray(savedSettings)) {
      throw new Error('Saved notification settings are invalid.');
    }

    this.settings = { ...DEFAULT_SETTINGS, ...savedSettings as Partial<NotificationSettings> };
  }

  async saveSettings(settings: Partial<NotificationSettings>): Promise<void> {
    await this.initialize();
    const updatedSettings = { ...this.settings, ...settings };
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updatedSettings));
    this.settings = updatedSettings;

    if (Platform.OS === 'web') return;
    const { granted } = await Notifications.getPermissionsAsync();
    if (updatedSettings.enabled && !granted) {
      await this.cancelReminderNotifications();
      throw new Error('Notification permission is not granted. Allow notifications in device settings.');
    }
    if (updatedSettings.enabled) {
      await this.scheduleDailyRemindersInternal();
    } else {
      await this.cancelReminderNotifications();
    }
  }

  getSettings(): NotificationSettings {
    return { ...this.settings };
  }

  private isQuietHours(time?: string): boolean {
    const [hour, minute] = (time ?? this.getCurrentTime()).split(':').map(Number);
    const currentTime = hour * 60 + minute;
    const [startHour, startMinute] = this.settings.quietHoursStart.split(':').map(Number);
    const [endHour, endMinute] = this.settings.quietHoursEnd.split(':').map(Number);
    const quietStart = startHour * 60 + startMinute;
    const quietEnd = endHour * 60 + endMinute;

    if (quietStart > quietEnd) {
      return currentTime >= quietStart || currentTime < quietEnd;
    }
    return currentTime >= quietStart && currentTime < quietEnd;
  }

  private getCurrentTime(): string {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  async scheduleDailyReminders(): Promise<void> {
    await this.initialize();
    await this.scheduleDailyRemindersInternal();
  }

  private async scheduleDailyRemindersInternal(): Promise<void> {
    if (Platform.OS === 'web' || !this.settings.enabled) return;

    const { granted } = await Notifications.getPermissionsAsync();
    if (!granted) {
      await this.cancelReminderNotifications();
      throw new Error('Notification permission is not granted. Allow notifications in device settings.');
    }

    await this.cancelReminderNotifications();

    if (this.settings.morningReminders && !this.isQuietHours(this.settings.morningTime)) {
      const [hour, minute] = this.settings.morningTime.split(':').map(Number);
      await this.scheduleReminder(
        'morning_reminder',
        '🌅 Good Morning!',
        this.settings.motivationalMessages
          ? 'Start your day with purpose - check your habits!'
          : 'Check your habits to start the day.',
        hour,
        minute,
        'habit-reminders',
      );
    }

    if (this.settings.eveningReminders && !this.isQuietHours(this.settings.eveningTime)) {
      const [hour, minute] = this.settings.eveningTime.split(':').map(Number);
      await this.scheduleReminder(
        'evening_reminder',
        '🌙 Evening Check-in',
        this.settings.motivationalMessages
          ? "Don't forget to complete your habits before bed."
          : 'Check which habits you have left for today.',
        hour,
        minute,
        'habit-reminders',
      );
    }

    if (this.settings.streakReminders && !this.isQuietHours('14:00')) {
      await this.scheduleReminder(
        'streak_motivation',
        '🔥 Streak Check',
        "Don't break your streak! Complete your habits today.",
        14,
        0,
        'habit-streaks',
      );
    }
  }

  private async scheduleReminder(
    type: string,
    title: string,
    body: string,
    hour: number,
    minute: number,
    channelId: string,
  ): Promise<void> {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { type },
        sound: 'default',
        ...(Platform.OS === 'android' ? { channelId } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        ...(Platform.OS === 'android' ? { channelId } : {}),
      },
    });
  }

  async sendImmediateNotification(
    title: string,
    body: string,
    data: Record<string, unknown> = {},
  ): Promise<boolean> {
    await this.initialize();
    if (Platform.OS === 'web' || !this.settings.enabled || this.isQuietHours()) return false;

    const { granted } = await Notifications.getPermissionsAsync();
    if (!granted) return false;

    await Notifications.scheduleNotificationAsync({
      content: { title, body, data, sound: 'default' },
      trigger: null,
    });
    return true;
  }

  async requestPermissions(): Promise<boolean> {
    await this.initialize();
    if (Platform.OS === 'web') return false;

    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    if (current.canAskAgain === false) return false;

    const requested = await Notifications.requestPermissionsAsync();
    if (requested.granted && this.settings.enabled) {
      await this.scheduleDailyReminders();
    }
    return requested.granted;
  }

  async cancelAllNotifications(): Promise<void> {
    await this.cancelReminderNotifications();
  }

  private async cancelReminderNotifications(): Promise<void> {
    if (Platform.OS === 'web') return;

    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const reminderIds = scheduled
      .filter(notification => {
        const type = notification.content.data.type;
        return typeof type === 'string' && REMINDER_TYPES.has(type);
      })
      .map(notification => notification.identifier);

    await Promise.all(
      reminderIds.map(identifier =>
        Notifications.cancelScheduledNotificationAsync(identifier),
      ),
    );
  }

  async getDebugInfo(): Promise<{
    settings: NotificationSettings;
    scheduledNotifications: number;
    isQuietHours: boolean;
    isInitialized: boolean;
  }> {
    await this.initialize();
    const scheduledNotifications = Platform.OS === 'web'
      ? []
      : await Notifications.getAllScheduledNotificationsAsync();

    return {
      settings: this.getSettings(),
      scheduledNotifications: scheduledNotifications.filter(notification => {
        const type = notification.content.data.type;
        return typeof type === 'string' && REMINDER_TYPES.has(type);
      }).length,
      isQuietHours: this.isQuietHours(),
      isInitialized: this.isInitialized,
    };
  }
}

export const enhancedNotificationService = new EnhancedNotificationService();
export type { NotificationSettings };
export { DEFAULT_SETTINGS };
