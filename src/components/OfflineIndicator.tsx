import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-xl border border-[var(--lc-warning-amber)]/40 bg-[var(--lc-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--lc-on-surface)] shadow-lg md:bottom-4"
    >
      <WifiOff size={15} className="shrink-0 text-[var(--lc-warning-amber)]" />
      <span>Offline Mode · Cached data &amp; Virtual Sandbox active</span>
    </div>
  );
};
