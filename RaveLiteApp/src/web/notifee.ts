/**
 * A stand-in for `@notifee/react-native` in the web build only (see the
 * alias in webpack.config.js). A web page cannot schedule notifications,
 * run a foreground service or open Android's settings, so every call
 * here does nothing and reports that notifications are off.
 *
 * The web build shows chimes on Today's chime card while the page is
 * open. Nothing here is used by the Android app.
 */

/* eslint-disable @typescript-eslint/no-unused-vars */

export const AndroidImportance = {
  DEFAULT: 3,
  HIGH: 4,
  LOW: 2,
  MIN: 1,
  NONE: 0,
} as const;

export const AndroidVisibility = {PRIVATE: 0, PUBLIC: 1, SECRET: -1} as const;

export const EventType = {
  UNKNOWN: -1,
  DISMISSED: 0,
  PRESS: 1,
  ACTION_PRESS: 2,
  DELIVERED: 3,
} as const;

export const TriggerType = {TIMESTAMP: 0, INTERVAL: 1} as const;

export const AlarmType = {
  SET: 0,
  SET_AND_ALLOW_WHILE_IDLE: 1,
  SET_EXACT: 2,
  SET_EXACT_AND_ALLOW_WHILE_IDLE: 3,
  SET_ALARM_CLOCK: 4,
} as const;

export const AuthorizationStatus = {
  NOT_DETERMINED: -1,
  DENIED: 0,
  AUTHORIZED: 1,
  PROVISIONAL: 2,
} as const;

type Anything = any; // eslint-disable-line @typescript-eslint/no-explicit-any

const settings = {authorizationStatus: AuthorizationStatus.DENIED, android: {}};

const notifee = {
  onBackgroundEvent(_handler: Anything): void {},
  onForegroundEvent(_handler: Anything): () => void {
    return () => undefined;
  },
  registerForegroundService(_runner: Anything): void {},
  async stopForegroundService(): Promise<void> {},
  async requestPermission(): Promise<typeof settings> {
    return settings;
  },
  async getNotificationSettings(): Promise<typeof settings> {
    return settings;
  },
  async createChannel(_channel: Anything): Promise<string> {
    return '';
  },
  async deleteChannel(_id: string): Promise<void> {},
  async displayNotification(_n: Anything): Promise<string> {
    return '';
  },
  async createTriggerNotification(_n: Anything, _t: Anything): Promise<string> {
    return '';
  },
  async getTriggerNotifications(): Promise<Anything[]> {
    return [];
  },
  async cancelTriggerNotification(_id: string): Promise<void> {},
  async cancelNotification(_id: string): Promise<void> {},
  async cancelAllNotifications(): Promise<void> {},
  async isBatteryOptimizationEnabled(): Promise<boolean> {
    return false;
  },
  async getPowerManagerInfo(): Promise<Anything> {
    return {activity: null};
  },
  async openNotificationSettings(): Promise<void> {},
  async openBatteryOptimizationSettings(): Promise<void> {},
  async openPowerManagerSettings(): Promise<void> {},
  async openAlarmPermissionSettings(): Promise<void> {},
};

export type Event = Anything;
export type Notification = Anything;

export default notifee;
