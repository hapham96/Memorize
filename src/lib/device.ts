/**
 * Where the app is running, for the admin numbers and for GA4 (see
 * `CONTEXT.md`: In-App Browser, Installed App). It only reads the browser; the
 * backend stores what `reportDevice` sends.
 */

export type DevicePlatform = 'ios' | 'android' | 'desktop';

export interface DeviceInfo {
  platform: DevicePlatform;
  /** Opened inside another app (Facebook, Zalo, TikTok…): no push, no install. */
  inAppBrowser: boolean;
  /** Opened from the home screen rather than a browser tab. */
  installed: boolean;
}

/** What detection reads, so it can be exercised without a browser. */
export interface DeviceEnv {
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
  /** `display-mode: standalone` or iOS's `navigator.standalone`. */
  standalone: boolean;
}

/** Apps whose browser is named in the user agent. */
const IN_APP_AGENT =
  /FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Zalo|TikTok|musical_ly|BytedanceWebview|trill_|Line\/|KAKAOTALK/i;

function currentEnv(): DeviceEnv {
  return {
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    maxTouchPoints: navigator.maxTouchPoints,
    standalone:
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as { standalone?: boolean }).standalone === true,
  };
}

function isIosAgent(env: DeviceEnv): boolean {
  return (
    /iPad|iPhone|iPod/.test(env.userAgent) ||
    // iPadOS reports a Mac; only the touch points give it away.
    (env.platform === 'MacIntel' && env.maxTouchPoints > 1)
  );
}

export function detectDevice(env: DeviceEnv = currentEnv()): DeviceInfo {
  const ios = isIosAgent(env);
  const android = !ios && /Android/i.test(env.userAgent);
  const platform: DevicePlatform = ios ? 'ios' : android ? 'android' : 'desktop';

  // An Installed App is never an In-App Browser, and on iOS it has no
  // `Safari/` token in its user agent, which must not read as a web view.
  if (env.standalone) return { platform, inAppBrowser: false, installed: true };

  const inAppBrowser =
    IN_APP_AGENT.test(env.userAgent) ||
    // Android's WebView marks itself `; wv)`.
    (android && /; wv\)/.test(env.userAgent)) ||
    // iOS web views leave out `Safari/`; Safari, Chrome, Firefox and Edge keep it.
    (ios && !/Safari\//.test(env.userAgent));

  return { platform, inAppBrowser, installed: false };
}

/** One word for the GA4 user property; mirrors the admin's device groups. */
export function deviceGroup(info: DeviceInfo): string {
  if (info.inAppBrowser) return 'in_app';
  if (info.platform === 'ios') return info.installed ? 'ios_installed' : 'ios_browser';
  return info.platform;
}
