import { trackEvent } from '@/lib/analytics';
import { NotificationPermissionState } from '@/lib/notifications';
import { loadNotificationPrompt, saveNotificationPrompt } from '@/lib/storage';

const ASK_AGAIN_AFTER_MS = 3 * 24 * 60 * 60 * 1000;
const MAX_ASKS = 2;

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
  if (permission === 'unsupported' && !needsHomeScreenForPush()) return false;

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

export function dismissNotificationRow(): void {
  saveNotificationPrompt({ ...loadNotificationPrompt(), rowDismissed: true });
}

/** The home screen's row: only after a popup, while the browser is still undecided. */
export function shouldShowNotificationRow(permission: NotificationPermissionState): boolean {
  const { asks, rowDismissed } = loadNotificationPrompt();
  return permission === 'default' && asks > 0 && !rowDismissed;
}

/** At a moment we would have asked, in a browser that cannot: counted once. */
export function reportUnsupportedBrowser(permission: NotificationPermissionState): void {
  if (permission !== 'unsupported' || needsHomeScreenForPush()) return;
  const state = loadNotificationPrompt();
  if (state.unsupportedReported) return;
  trackEvent('notification_unsupported');
  saveNotificationPrompt({ ...state, unsupportedReported: true });
}
