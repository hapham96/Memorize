'use client';

import { useEffect } from 'react';
import { setAnalyticsUserProperties } from '@/lib/analytics';
import { reportDevice } from '@/lib/api/device-client';
import { detectDevice, deviceGroup } from '@/lib/device';
import { reportInstalledOpen } from '@/lib/notification-prompt';

/**
 * Tells GA4 (every visitor) and the backend (a signed-in account) which device
 * the app is running on. The backend keeps the last one it heard, so this runs
 * on every load rather than once.
 */
export function useDeviceReporting(userId: number | null): void {
  useEffect(() => {
    setAnalyticsUserProperties({ device_group: deviceGroup(detectDevice()) });
  }, []);

  useEffect(() => {
    if (userId === null) return;
    // A failed report costs one admin data point; it must never reach the user.
    reportDevice(detectDevice()).catch(() => {});
    reportInstalledOpen(detectDevice());
  }, [userId]);
}
