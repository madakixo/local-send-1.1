import React, { useEffect, useState } from 'react';
import {
  Check,
  Info,
  RefreshCw,
  Save,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface SettingsScreenProps {
  currentName: string;
  isVirtualModeEnabled: boolean;
  onSaveName: (newName: string) => void;
  onToggleVirtualMode: (enabled: boolean) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  currentName,
  isVirtualModeEnabled,
  onSaveName,
  onToggleVirtualMode,
}) => {
  const [nameInput, setNameInput] = useState(currentName);
  const [savedNotice, setSavedNotice] = useState(false);
  const [swUpdatedNotice, setSwUpdatedNotice] = useState(false);

  const {
    isInstallable,
    isInstalled,
    isIOS,
    isAndroid,
    isOnline,
    swStatus,
    checkForUpdates,
    clearOfflineCache,
  } = usePWAInstall();

  useEffect(() => {
    setNameInput(currentName);
  }, [currentName]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    onSaveName(nameInput.trim());
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleCheckUpdates = async () => {
    await checkForUpdates();
    setSwUpdatedNotice(true);
    window.setTimeout(() => setSwUpdatedNotice(false), 2000);
  };

  const installStatusLabel = isInstalled
    ? 'Installed (Standalone App)'
    : isInstallable
      ? 'Ready to Install'
      : isIOS
        ? 'Safari Add to Home Screen'
        : isAndroid
          ? 'Android Browser Compatible'
          : 'Browser Tab';

  return (
    <div className="flex h-full flex-col">
      <header className="border-b border-[var(--lc-border)] bg-[var(--lc-surface)]/90 px-4 py-3.5 backdrop-blur-md md:px-6">
        <h1 className="text-lg font-bold text-[var(--lc-on-surface)]">
          App Settings
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto flex max-w-2xl flex-col gap-4 pb-6">
          {/* Device Identification */}
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-[var(--lc-border)] bg-[var(--lc-surface)] p-5"
          >
            <h2 className="text-base font-bold text-[var(--lc-primary)]">
              Device Identification
            </h2>
            <p className="mt-1 text-xs text-[var(--lc-on-surface-variant)]">
              Name visible to nearby Wi-Fi &amp; Bluetooth peers
            </p>

            <div className="mt-4">
              <label
                htmlFor="setting_device_name_input"
                className="mb-1.5 block text-xs font-semibold text-[var(--lc-on-surface-variant)]"
              >
                Display Name
              </label>
              <input
                id="setting_device_name_input"
                data-testid="setting_device_name_input"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--lc-border)] bg-[var(--lc-background)] px-3.5 text-sm text-[var(--lc-on-surface)] focus:border-[var(--lc-primary)] focus:outline-none"
              />
            </div>

            <div className="mt-4 flex items-center justify-end gap-3">
              {savedNotice && (
                <span className="flex items-center gap-1 text-xs font-medium text-[var(--lc-primary)]">
                  <Check size={14} />
                  Saved
                </span>
              )}
              <button
                type="submit"
                data-testid="save_device_name_button"
                className="flex h-11 items-center gap-2 rounded-xl bg-[var(--lc-primary)] px-4 text-sm font-semibold text-[var(--lc-on-primary)] transition-opacity hover:opacity-90"
              >
                <Save size={16} />
                <span>Save Name</span>
              </button>
            </div>
          </form>

          {/* Virtual Sandbox Playground */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--lc-border)] bg-[var(--lc-surface)] p-5">
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-bold text-[var(--lc-on-surface)]">
                Virtual Sandbox Playground
              </h2>
              <p className="mt-1 text-xs text-[var(--lc-on-surface-variant)]">
                Includes virtual simulated peer nodes for browser testing
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isVirtualModeEnabled}
              aria-label="Toggle Virtual Sandbox Playground"
              data-testid="settings_virtual_switch"
              onClick={() => onToggleVirtualMode(!isVirtualModeEnabled)}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lc-primary)] ${
                isVirtualModeEnabled
                  ? 'bg-[var(--lc-primary)]'
                  : 'bg-[var(--lc-surface-variant)]'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  isVirtualModeEnabled ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Android App & PWA Compatibility Settings */}
          <section className="rounded-2xl border border-[var(--lc-border)] bg-[var(--lc-surface)] p-5">
            <div className="flex items-center gap-2">
              <Smartphone size={18} className="text-[var(--lc-primary)]" />
              <h2 className="text-base font-bold text-[var(--lc-on-surface)]">
                Android App &amp; PWA Compatibility
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--lc-on-surface-variant)]">
              Install Local Connect directly to your Android home screen or desktop as a standalone app with offline caching.
            </p>

            <dl className="mt-4 divide-y divide-[var(--lc-border)]/60 text-sm">
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[var(--lc-on-surface-variant)]">App Mode</dt>
                <dd className="font-semibold text-[var(--lc-on-surface)] text-right">
                  {installStatusLabel}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[var(--lc-on-surface-variant)]">Offline Worker</dt>
                <dd className="font-semibold text-[var(--lc-on-surface)] text-right capitalize">
                  {swStatus === 'active'
                    ? 'Active & Ready'
                    : swStatus === 'registering'
                      ? 'Registering'
                      : 'Unsupported'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[var(--lc-on-surface-variant)]">Connectivity</dt>
                <dd className="font-semibold text-[var(--lc-on-surface)] text-right">
                  {isOnline ? 'Online' : 'Offline (Cached)'}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-col gap-2.5">
              <PWAInstallButton />

              {!isInstalled && !isInstallable && !isIOS && (
                <p className="rounded-xl bg-[var(--lc-surface-variant)]/40 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--lc-on-surface-variant)]">
                  To install on Android: open this URL in Chrome or Edge, tap the browser menu (⋮), and select{' '}
                  <strong className="text-[var(--lc-on-surface)]">Add to Home screen</strong> or{' '}
                  <strong className="text-[var(--lc-on-surface)]">Install app</strong>.
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                {swUpdatedNotice && (
                  <span className="mr-auto flex items-center gap-1 text-xs font-medium text-[var(--lc-primary)]">
                    <Check size={14} />
                    Worker checked
                  </span>
                )}
                <a
                  href="/local-connect.apk"
                  download="LocalConnect.apk"
                  data-testid="download_apk_button"
                  className="flex h-10 items-center gap-1.5 rounded-xl bg-[var(--lc-primary-container)] px-3.5 text-xs font-semibold text-[var(--lc-on-primary-container)] hover:opacity-90 whitespace-nowrap"
                >
                  <Smartphone size={14} />
                  <span>Download APK</span>
                </a>
                <button
                  type="button"
                  onClick={handleCheckUpdates}
                  className="flex h-10 items-center gap-1.5 rounded-xl border border-[var(--lc-border)] bg-[var(--lc-surface)] px-3.5 text-xs font-semibold text-[var(--lc-on-surface)] hover:bg-[var(--lc-surface-variant)]/50 whitespace-nowrap"
                >
                  <RefreshCw size={14} />
                  <span>Check Updates</span>
                </button>
                <button
                  type="button"
                  onClick={clearOfflineCache}
                  className="flex h-10 items-center gap-1.5 rounded-xl border border-[var(--lc-border)] bg-[var(--lc-surface)] px-3.5 text-xs font-semibold text-[var(--lc-on-surface-variant)] hover:bg-[var(--lc-surface-variant)]/50 whitespace-nowrap"
                >
                  <Trash2 size={14} />
                  <span>Reset Cache</span>
                </button>
              </div>
            </div>
          </section>

          {/* About App */}
          <div className="rounded-2xl border border-[var(--lc-border)] bg-[var(--lc-surface-variant)]/35 p-5">
            <div className="flex items-center gap-2">
              <Info size={18} className="text-[var(--lc-primary)]" />
              <h2 className="text-base font-bold text-[var(--lc-on-surface)]">
                Local Connect
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--lc-on-surface-variant)]">
              Installable Progressive Web App for peer-to-peer local device
              discovery, instant messaging, file transfers, and subnet
              diagnostics across Android, iOS, and desktop browsers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
