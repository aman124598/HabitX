const mockStorageData = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn((key: string) => Promise.resolve(mockStorageData.get(key) ?? null)),
    setItem: jest.fn((key: string, value: string) => {
      mockStorageData.set(key, value);
      return Promise.resolve();
    }),
  },
}));

jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));

jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
}));

import * as Notifications from 'expo-notifications';
import { enhancedNotificationService } from './enhancedNotificationService';

function scheduledNotification(identifier: string, type: string): Notifications.NotificationRequest {
  return {
    identifier,
    content: {
      title: null,
      subtitle: null,
      body: null,
      data: { type },
      categoryIdentifier: null,
      sound: null,
      launchImageName: '',
      badge: null,
      attachments: [],
      threadIdentifier: null,
    },
    trigger: null,
  };
}

describe('notification settings and scheduling', () => {
  beforeEach(() => {
    mockStorageData.clear();
    jest.clearAllMocks();
  });

  test('requests permission only after user action and cancels only HabitX reminders', async () => {
    const denied = {
      status: 'undetermined',
      expires: 'never',
      granted: false,
      canAskAgain: true,
    } as Notifications.NotificationPermissionsStatus;
    const granted = {
      status: 'granted',
      expires: 'never',
      granted: true,
      canAskAgain: true,
    } as Notifications.NotificationPermissionsStatus;
    jest.mocked(Notifications.getPermissionsAsync).mockResolvedValue(denied);
    jest.mocked(Notifications.requestPermissionsAsync).mockResolvedValue(granted);
    jest.mocked(Notifications.getAllScheduledNotificationsAsync).mockResolvedValue([
      scheduledNotification('habitx-reminder', 'morning_reminder'),
      scheduledNotification('xp-reward', 'xp_reward'),
    ]);
    jest.mocked(Notifications.scheduleNotificationAsync).mockResolvedValue('scheduled-id');

    await enhancedNotificationService.initialize();
    expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();

    await expect(enhancedNotificationService.requestPermissions()).resolves.toBe(true);
    jest.mocked(Notifications.getPermissionsAsync).mockResolvedValue(granted);
    await enhancedNotificationService.saveSettings({ enabled: true });

    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('habitx-reminder');
    expect(Notifications.cancelScheduledNotificationAsync).not.toHaveBeenCalledWith('xp-reward');
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(3);
  });
});
