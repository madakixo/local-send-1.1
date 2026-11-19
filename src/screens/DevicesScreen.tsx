import React, { useState } from 'react';
import {
  Beaker,
  Plus,
  RefreshCw,
  WifiOff,
  X,
} from 'lucide-react';
import {
  DeviceFilter,
  DeviceItem,
  LocalNetworkDetails,
} from '../types/models';
import { DeviceCard } from '../components/DeviceCard';
import { RadarScannerView } from '../components/RadarScannerView';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface DevicesScreenProps {
  networkDetails: LocalNetworkDetails;
  devices: DeviceItem[];
  pingLatencies: Record<string, number>;
  selectedFilter: DeviceFilter;
  isScanning: boolean;
  isVirtualModeEnabled: boolean;
  onFilterSelect: (filter: DeviceFilter) => void;
  onScanClick: () => void;
  onToggleVirtualMode: (enabled: boolean) => void;
  onDeviceClick: (peer: DeviceItem) => void;
  onPingClick: (peer: DeviceItem) => void;
  onFavoriteToggle: (peer: DeviceItem) => void;
  onAddManualIpClick: (ip: string, name: string, port: number) => void;
}

const FILTERS: { key: DeviceFilter; label: string }[] = [
  { key: 'ALL', label: 'All Nodes' },
  { key: 'WIFI', label: 'Wi-Fi LAN' },
  { key: 'BLUETOOTH', label: 'Bluetooth' },
  { key: 'VIRTUAL', label: 'Sandbox' },
];

export const DevicesScreen: React.FC<DevicesScreenProps> = ({
  networkDetails,
  devices,
  pingLatencies,
  selectedFilter,
  isScanning,
  isVirtualModeEnabled,
  onFilterSelect,
  onScanClick,
  onToggleVirtualMode,
  onDeviceClick,
  onPingClick,
  onFavoriteToggle,
  onAddManualIpClick,
}) => {
  const [showManualIpDialog, setShowManualIpDialog] = useState(false);
  const [ipInput, setIpInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [portInput, setPortInput] = useState('8888');

  const handleOpenManualDialog = () => {
    setIpInput('');
    setNameInput('');
    setPortInput('8888');
    setShowManualIpDialog(true);
  };

  const handleSubmitManualIp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ipInput.trim()) return;
    const parsedPort = parseInt(portInput, 10);
    const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 8888;
    onAddManualIpClick(ipInput.trim(), nameInput.trim(), port);
    setShowManualIpDialog(false);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Screen Header */}
      <header className="flex items-center justify-between gap-4 border-b border-[var(--lc-border)] bg-[var(--lc-surface)]/90 px-4 py-3 backdrop-blur-md md:px-6">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-[var(--lc-on-surface)]">
            Local Connect Radar
          </h1>
          <p className="truncate text-xs text-[var(--lc-on-surface-variant)] font-mono-tabular">
            IP: {networkDetails.ipAddress} · {networkDetails.wifiSsid}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="md:hidden">
            <PWAInstallButton compact />
          </div>
          <button
            type="button"
            onClick={onScanClick}
            data-testid="scan_button"
            aria-label="Scan Devices"
            className="flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--lc-border)] bg-[var(--lc-surface)] px-3 text-sm font-medium text-[var(--lc-primary)] transition-colors hover:bg-[var(--lc-primary-container)]/40 focus-visible:outline-2 focus-visible:outline-[var(--lc-primary)] whitespace-nowrap shrink-0"
          >
            <RefreshCw
              size={18}
              className={isScanning ? 'animate-spin' : ''}
            />
            <span className="hidden sm:inline">
              {isScanning ? 'Scanning' : 'Scan'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleOpenManualDialog}
            data-testid="add_manual_ip_fab"
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--lc-primary)] px-4 text-sm font-semibold text-[var(--lc-on-primary)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lc-primary)] whitespace-nowrap shrink-0"
          >
            <Plus size={18} />
            <span>Connect IP</span>
          </button>
        </div>
      </header>

      {/* Virtual Sandbox Banner Bar */}
      <div className="flex items-center justify-between gap-4 border-b border-[var(--lc-border)] bg-[var(--lc-secondary-container)]/45 px-4 py-2 md:px-6">
        <div className="flex items-center gap-2 text-[var(--lc-on-secondary-container)]">
          <Beaker size={18} className="shrink-0" />
          <span className="text-xs font-semibold sm:text-sm">
            Virtual Sandbox Mode
          </span>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isVirtualModeEnabled}
          aria-label="Toggle Virtual Sandbox Mode"
          data-testid="virtual_sandbox_switch"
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

      {/* Main Content Area: Responsive 2-column on Desktop, Stacked on Mobile */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 p-4 md:p-6 lg:grid-cols-12">
          {/* Left Column: Radar Scanner */}
          <section className="lg:col-span-5">
            <div className="rounded-2xl border border-[var(--lc-border)] bg-[var(--lc-surface)] p-4">
              <div className="mb-2 flex items-center justify-between text-xs text-[var(--lc-on-surface-variant)]">
                <span className="font-semibold text-[var(--lc-on-surface)]">
                  Proximity Sweep
                </span>
                <span className="font-mono-tabular">
                  {devices.length} {devices.length === 1 ? 'node' : 'nodes'} visible
                </span>
              </div>
              <RadarScannerView
                devices={devices}
                isScanning={isScanning}
                onDeviceClick={onDeviceClick}
              />
              <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--lc-on-surface-variant)]">
                <span className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: 'var(--lc-wifi-blue)' }}
                  />
                  Wi-Fi / Sandbox
                </span>
                <span className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: 'var(--lc-bt-purple)' }}
                  />
                  Bluetooth
                </span>
              </div>
            </div>
          </section>

          {/* Right Column: Filter Tabs & Devices List */}
          <section className="flex flex-col gap-4 lg:col-span-7">
            {/* Filter Controls */}
            <div
              className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[var(--lc-surface-variant)]/50 p-1"
              role="tablist"
              aria-label="Filter discovered devices"
            >
              {FILTERS.map((f) => {
                const active = selectedFilter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-testid={`filter_${f.key}`}
                    onClick={() => onFilterSelect(f.key)}
                    className={`min-h-[40px] flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--lc-primary)] sm:text-sm ${
                      active
                        ? 'bg-[var(--lc-surface)] text-[var(--lc-on-surface)] shadow-sm'
                        : 'text-[var(--lc-on-surface-variant)] hover:text-[var(--lc-on-surface)]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            {/* Devices List */}
            {devices.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--lc-border)] bg-[var(--lc-surface)]/50 px-6 py-14 text-center">
                <WifiOff
                  size={44}
                  className="text-[var(--lc-on-surface-variant)] opacity-75"
                />
                <h2 className="mt-3 text-base font-bold text-[var(--lc-on-surface)]">
                  No Nearby Devices Discovered
                </h2>
                <p className="mt-1 text-sm text-[var(--lc-on-surface-variant)]">
                  Tap Scan or turn on Virtual Sandbox mode
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 pb-4">
                {devices.map((device) => (
                  <DeviceCard
                    key={device.id}
                    device={device}
                    latencyMs={pingLatencies[device.id]}
                    onChatClick={onDeviceClick}
                    onPingClick={onPingClick}
                    onFavoriteToggle={onFavoriteToggle}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Connect to Direct IP Modal */}
      {showManualIpDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setShowManualIpDialog(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="manual-ip-title"
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[var(--lc-border)] bg-[var(--lc-surface)] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="manual-ip-title"
                className="text-lg font-bold text-[var(--lc-on-surface)]"
              >
                Connect to Direct IP
              </h2>
              <button
                type="button"
                onClick={() => setShowManualIpDialog(false)}
                aria-label="Close dialog"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--lc-on-surface-variant)] hover:bg-[var(--lc-surface-variant)]/60"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitManualIp} className="flex flex-col gap-4">
              <div>
                <label
                  htmlFor="input_ip_address"
                  className="mb-1.5 block text-xs font-semibold text-[var(--lc-on-surface-variant)]"
                >
                  IP Address (e.g. 192.168.1.45)
                </label>
                <input
                  id="input_ip_address"
                  data-testid="input_ip_address"
                  type="text"
                  required
                  value={ipInput}
                  onChange={(e) => setIpInput(e.target.value)}
                  placeholder="192.168.1.45"
                  className="h-11 w-full rounded-xl border border-[var(--lc-border)] bg-[var(--lc-background)] px-3.5 text-sm text-[var(--lc-on-surface)] font-mono-tabular focus:border-[var(--lc-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="input_device_name"
                  className="mb-1.5 block text-xs font-semibold text-[var(--lc-on-surface-variant)]"
                >
                  Device Name (Optional)
                </label>
                <input
                  id="input_device_name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Workstation LAN"
                  className="h-11 w-full rounded-xl border border-[var(--lc-border)] bg-[var(--lc-background)] px-3.5 text-sm text-[var(--lc-on-surface)] focus:border-[var(--lc-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="input_port"
                  className="mb-1.5 block text-xs font-semibold text-[var(--lc-on-surface-variant)]"
                >
                  Port (Default 8888)
                </label>
                <input
                  id="input_port"
                  type="number"
                  value={portInput}
                  onChange={(e) => setPortInput(e.target.value)}
                  placeholder="8888"
                  className="h-11 w-full rounded-xl border border-[var(--lc-border)] bg-[var(--lc-background)] px-3.5 text-sm text-[var(--lc-on-surface)] font-mono-tabular focus:border-[var(--lc-primary)] focus:outline-none"
                />
              </div>

              <div className="mt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowManualIpDialog(false)}
                  className="h-11 rounded-xl px-4 text-sm font-medium text-[var(--lc-on-surface-variant)] hover:bg-[var(--lc-surface-variant)]/50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-testid="confirm_manual_ip_button"
                  className="h-11 rounded-xl bg-[var(--lc-primary)] px-5 text-sm font-semibold text-[var(--lc-on-primary)] hover:opacity-90"
                >
                  Connect
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
