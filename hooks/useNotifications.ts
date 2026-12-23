import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import SafeNotifications from '../lib/safeNotifications';
import { Platform } from 'react-native';
import { enhancedNotificationService } from '../lib/enhancedNotificationService';
import { useRouter } from 'expo-router';

export function useNotifications() {
  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (Platform.OS === 'web') return;

    enhancedNotificationService.initialize().catch(error => {
      console.error('Failed to initialize notifications:', error);
    });

    // Listen for notifications while app is in foreground
    notificationListener.current = SafeNotifications.addNotificationReceivedListener(notification => {
      // Fix deprecation warning by accessing data properly
      const notificationData = notification.request.content.data;
      console.log('Notification received:', {
        title: notification.request.content.title,
        body: notification.request.content.body,
        data: notificationData
      });
    });

    // Listen for user interactions with notifications
    responseListener.current = SafeNotifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      console.log('Notification response received:', data);

      // Handle navigation based on notification type
      switch (data?.type) {
        case 'morning_reminder':
        case 'evening_reminder':
        case 'daily_reminder':
          // Navigate to home screen
          router.navigate('/(tabs)/home');
          break;
        case 'streak_motivation':
          // Navigate to home screen to see habits
          router.navigate('/(tabs)/home');
          break;
        case 'xp_reward':
        case 'level_up':
          // Navigate to stats/gamification screen
          router.navigate('/(tabs)/stats');
          break;
        default:
          // Default navigation to home
          router.navigate('/(tabs)/home');
      }
    });

    // Cleanup listeners on unmount
    return () => {
      try {
        if (notificationListener.current && typeof notificationListener.current.remove === 'function') {
          notificationListener.current.remove();
        }
        if (responseListener.current && typeof responseListener.current.remove === 'function') {
          responseListener.current.remove();
        }
      } catch (e) {
        // ignore cleanup errors
      }
    };
  }, []);

  return {
    requestPermissions: enhancedNotificationService.requestPermissions.bind(enhancedNotificationService),
    scheduleDailyReminders: enhancedNotificationService.scheduleDailyReminders.bind(enhancedNotificationService),
    sendImmediateNotification: enhancedNotificationService.sendImmediateNotification.bind(enhancedNotificationService),
    cancelAllNotifications: enhancedNotificationService.cancelAllNotifications.bind(enhancedNotificationService),
    getSettings: enhancedNotificationService.getSettings.bind(enhancedNotificationService),
    saveSettings: enhancedNotificationService.saveSettings.bind(enhancedNotificationService),
    getDebugInfo: enhancedNotificationService.getDebugInfo.bind(enhancedNotificationService),
  };
}
