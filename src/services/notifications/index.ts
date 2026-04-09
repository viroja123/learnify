import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const INACTIVITY_KEY = 'LAST_ACTIVE_TIME';
const NOTIFICATION_ID = 'inactivity-reminder';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const NotificationService = {
  // ✅ Request permissions
  async requestPermissions() {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#3b82f6',
      });
    }

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();

    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } =
        await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === 'granted';
  },

  // ✅ Call this whenever user opens app or interacts
  async updateLastActiveTime() {
    const now = Date.now();
    await AsyncStorage.setItem(INACTIVITY_KEY, now.toString());

    // Reschedule notification
    await this.scheduleInactivityNotification();
  },

  async scheduleInactivityNotification() {
    try {
      await Notifications.cancelScheduledNotificationAsync(
        NOTIFICATION_ID
      );

      const lastActive = await AsyncStorage.getItem(INACTIVITY_KEY);
      const now = Date.now();

      let delay = 24 * 60 * 60; // 24h in seconds

      if (lastActive) {
        const diff = now - parseInt(lastActive, 10);
        const remaining = 24 * 60 * 60 * 1000 - diff;

        if (remaining > 0) {
          delay = Math.floor(remaining / 1000);
        } else {
          delay = 5;
        }
      }

      await Notifications.scheduleNotificationAsync({
        identifier: NOTIFICATION_ID,
        content: {
          title: 'We miss you at Learnify!',
          body: 'Come back and continue your learning journey 🚀',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: delay,
          repeats: false,
        },
      });
    } catch (error) {
      console.log('Notification error:', error);
    }
  },

  // ✅ Milestone notification (instant)
  async scheduleBookmarkMilestoneNotification() {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Milestone Reached! 🎉',
        body: "You've bookmarked 5 courses! Keep going!",
      },
      trigger: null,
    });
  },

  // ✅ Optional: clear all notifications
  async clearAll() {
    await Notifications.cancelAllScheduledNotificationsAsync();
  },
};