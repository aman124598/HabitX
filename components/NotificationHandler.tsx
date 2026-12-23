import React from 'react';
import { useNotifications } from '../hooks/useNotifications';

export function NotificationHandler({ children }: { children: React.ReactNode }) {
  useNotifications();
  return <>{children}</>;
}
