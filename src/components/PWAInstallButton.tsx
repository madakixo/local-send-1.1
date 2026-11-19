import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        data-testid="pwa_install_button"
        className={`flex items-center justify-center gap-2 rounded-xl bg-[var(--lc-primary)] text-[var(--lc-on-primary)] font-semibold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lc-primary)] whitespace-nowrap shrink-0 ${
          compact ? 'h-10 px-3 text-xs' : 'h-11 w-full px-4 text-sm'
        }`}
      >
        <Download size={16} className="shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          data-testid="pwa_ios_install_button"
          className={`flex items-center justify-center gap-2 rounded-xl border border-[var(--lc-border)] bg-[var(--lc-surface)] font-semibold text-[var(--lc-primary)] transition-colors hover:bg-[var(--lc-primary-container)]/35 whitespace-nowrap shrink-0 ${
            compact ? 'h-10 px-3 text-xs' : 'h-11 w-full px-4 text-sm'
          }`}
        >
          <Share size={15} className="shrink-0" />
          <span>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
            onClick={() => setShowIOSGuide(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div
              className="w-full max-w-sm rounded-2xl border border-[var(--lc-border)] bg-[var(--lc-surface)] p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3
                  id="ios-install-title"
                  className="text-base font-bold text-[var(--lc-on-surface)]"
                >
                  Install on iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--lc-on-surface-variant)] hover:bg-[var(--lc-surface-variant)]/50"
                >
                  <X size={18} />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-sm text-[var(--lc-on-surface-variant)]">
                <li>
                  1. Tap the <strong className="text-[var(--lc-on-surface)]">Share</strong> button in Safari&apos;s toolbar.
                </li>
                <li>
                  2. Scroll down and tap <strong className="text-[var(--lc-on-surface)]">Add to Home Screen</strong>.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 h-11 w-full rounded-xl bg-[var(--lc-primary)] text-sm font-semibold text-[var(--lc-on-primary)]"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
