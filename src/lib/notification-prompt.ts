import { trackEvent } from '@/lib/analytics';
import type { DeviceInfo } from '@/lib/device';
import { NotificationPermissionState } from '@/lib/notifications';
import { loadNotificationPrompt, saveNotificationPrompt } from '@/lib/storage';

const ASK_AGAIN_AFTER_MS = 3 * 24 * 60 * 60 * 1000;
const MAX_ASKS = 2;
const ROW_HIDDEN_FOR_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_ROW_CLOSES = 3;

/** A run left early still earns the question once this many words were graded. */
export const GRADED_WORDS_TO_ASK = 3;

function isIos(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    // iPadOS reports a Mac; only the touch points give it away.
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function isInstalled(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

/** iOS has no Notification API in a browser tab, only in the home-screen app. */
export function needsHomeScreenForPush(): boolean {
  return isIos() && !isInstalled();
}

/** Opened from the iPhone/iPad home screen, where push does work. */
export function isIosHomeScreenApp(): boolean {
  return isIos() && isInstalled();
}

/** Whether to ask now: once, then once more 3 days on. */
export function shouldAskForNotifications(
  permission: NotificationPermissionState,
): boolean {
  if (permission === 'granted' || permission === 'denied') return false;
  // An iPhone/iPad tab has its own install screen, which is not a popup.
  if (permission === 'unsupported') return false;

  const { asks, lastAskedAt } = loadNotificationPrompt();
  if (asks >= MAX_ASKS) return false;
  return !lastAskedAt || Date.now() - Date.parse(lastAskedAt) >= ASK_AGAIN_AFTER_MS;
}

/**
 * The question in the middle of a first sitting (ADR 0040). Only where the
 * browser can answer it now: an iPhone/iPad tab needs the home-screen steps,
 * which do not belong in the middle of a lesson.
 */
export function shouldAskMidSitting(permission: NotificationPermissionState): boolean {
  return permission === 'default' && shouldAskForNotifications(permission);
}

export function markNotificationsAsked(): void {
  const state = loadNotificationPrompt();
  saveNotificationPrompt({
    ...state,
    asks: state.asks + 1,
    lastAskedAt: new Date().toISOString(),
  });
}

/** What the Reminder Row says; one at a time, the first that applies. */
export type ReminderRowKind = 'open_browser' | 'install' | 'enable' | 'install_android';

/**
 * Which line the Reminder Row would show on this device, or none. Nothing for
 * an account that already allowed or blocked reminders, nor for a browser that
 * can never push (a desktop one without support).
 */
export function reminderRowKind(
  device: DeviceInfo,
  permission: NotificationPermissionState,
  /** Chrome offered its install box, so the app can be added in one tap. */
  canInstallPrompt = false,
): ReminderRowKind | null {
  // Push already works here; adding the app is a last, optional line.
  if (permission === 'granted') return canInstallPrompt ? 'install_android' : null;
  if (permission === 'denied') return null;
  if (device.inAppBrowser) return 'open_browser';
  if (needsInstallScreen(device)) return 'install';
  return permission === 'default' ? 'enable' : null;
}

/** The first sitting reached its end: from now on Home may carry the row. */
export function unlockReminderRow(): void {
  const state = loadNotificationPrompt();
  if (!state.rowUnlocked) saveNotificationPrompt({ ...state, rowUnlocked: true });
}

/** Unlocked, not hidden for now, not closed for good. */
export function isReminderRowDue(now = Date.now()): boolean {
  const state = loadNotificationPrompt();
  // `rowDismissed` is the old row's "closed for good".
  if (state.rowDismissed || state.rowCloses >= MAX_ROW_CLOSES) return false;
  // An account that was already asked had its first sitting.
  if (!state.rowUnlocked && state.asks === 0) return false;
  return !state.rowHiddenUntil || now >= Date.parse(state.rowHiddenUntil);
}

/** The ✕: hidden for 7 days; the third close is for good. */
export function closeReminderRow(now = Date.now()): void {
  const state = loadNotificationPrompt();
  saveNotificationPrompt({
    ...state,
    rowCloses: state.rowCloses + 1,
    rowHiddenUntil: new Date(now + ROW_HIDDEN_FOR_MS).toISOString(),
  });
}

/** An iPhone/iPad in Safari, not yet on the home screen: the install steps apply. */
export function needsInstallScreen(device: DeviceInfo): boolean {
  return device.platform === 'ios' && !device.installed && !device.inAppBrowser;
}

/** The end of the first sitting: the install screen, once. */
export function shouldShowInstallScreenNow(device: DeviceInfo): boolean {
  return needsInstallScreen(device) && !loadNotificationPrompt().installScreenShown;
}

export function markInstallScreenShown(): void {
  saveNotificationPrompt({ ...loadNotificationPrompt(), installScreenShown: true });
}

/** First open from the home screen on an iPhone/iPad: the install worked. */
export function reportInstalledOpen(device: DeviceInfo): void {
  if (device.platform !== 'ios' || !device.installed) return;
  const state = loadNotificationPrompt();
  if (state.installedReported) return;
  trackEvent('installed_app_open');
  saveNotificationPrompt({ ...state, installedReported: true });
}

/** At a moment we would have asked, in a browser that cannot: counted once. */
export function reportUnsupportedBrowser(permission: NotificationPermissionState): void {
  if (permission !== 'unsupported' || needsHomeScreenForPush()) return;
  const state = loadNotificationPrompt();
  if (state.unsupportedReported) return;
  trackEvent('notification_unsupported');
  saveNotificationPrompt({ ...state, unsupportedReported: true });
}
