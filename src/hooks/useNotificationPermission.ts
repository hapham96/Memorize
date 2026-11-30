'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  NotificationPermissionState,
  getNotificationPermission,
  requestNotificationPermission,
} from '@/lib/notifications';

/** The browser's notification permission, and asking for it. */
export function useNotificationPermission(userId: number | null) {
  const [permission, setPermission] = useState<NotificationPermissionState>('unsupported');

  // Read after mount (the server has no `Notification`), and again per account.
  useEffect(() => setPermission(getNotificationPermission()), [userId]);

  const requestPermission = useCallback(async () => {
    const result = await requestNotificationPermission();
    setPermission(result);
    return result;
  }, []);

  return { permission, requestPermission };
}
