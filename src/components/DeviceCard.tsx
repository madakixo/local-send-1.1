import React from 'react';
import {
  Activity,
  Bluetooth,
  Laptop,
  MonitorSmartphone,
  Star,
  Tablet,
  Wifi,
} from 'lucide-react';
import { ConnectionType, DeviceItem } from '../types/models';

interface DeviceCardProps {
  device: DeviceItem;
  latencyMs?: number;
  onChatClick: (device: DeviceItem) => void;
  onPingClick: (device: DeviceItem) => void;
  onFavoriteToggle: (device: DeviceItem) => void;
}

function getConnectionLabel(type: ConnectionType): string {
  switch (type) {
    case ConnectionType.WIFI_NSD:
      return 'Wi-Fi NSD';
    case ConnectionType.WIFI_DIRECT_IP:
      return 'LAN TCP';
    case ConnectionType.BLUETOOTH:
      return 'Bluetooth';
    case ConnectionType.VIRTUAL:
      return 'Virtual Sandbox';
  }
}

export const DeviceCard: React.FC<DeviceCardProps> = ({
  device,
  latencyMs,
  onChatClick,
  onPingClick,
  onFavoriteToggle,
}) => {
  const isBluetooth = device.connectionType === ConnectionType.BLUETOOTH;
  const isVirtual = device.connectionType === ConnectionType.VIRTUAL;

  const accentColor = isBluetooth
    ? 'var(--lc-bt-purple)'
    : isVirtual
      ? 'var(--lc-tertiary)'
      : 'var(--lc-wifi-blue)';

  const renderDeviceIcon = () => {
    const iconProps = { size: 22, style: { color: accentColor } };
    if (isBluetooth) return <Bluetooth {...iconProps} />;
    if (
      device.name.toLowerCase().includes('macbook') ||
      device.name.toLowerCase().includes('laptop')
    ) {
      return <Laptop {...iconProps} />;
    }
    if (device.name.toLowerCase().includes('tab')) {
      return <Tablet {...iconProps} />;
    }
    if (isVirtual) return <MonitorSmartphone {...iconProps} />;
    return <Wifi {...iconProps} />;
  };

  const subtitle = isBluetooth
    ? `BT MAC: ${device.macAddress ?? 'Scanning...'}`
    : `IP: ${device.ipAddress ?? 'Direct Socket'} · Port: ${device.port}`;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onChatClick(device)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onChatClick(device);
        }
      }}
      data-testid={`device_card_${device.id}`}
      className="group flex items-center gap-3 rounded-2xl border border-[var(--lc-border)] bg-[var(--lc-surface)] p-3.5 text-left transition-colors duration-150 hover:bg-[var(--lc-surface-variant)]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lc-primary)] cursor-pointer"
    >
      {/* Left Icon Avatar */}
      <div
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
        style={{
          backgroundColor: `color-mix(in srgb, ${accentColor} 14%, transparent)`,
        }}
      >
        {renderDeviceIcon()}
      </div>

      {/* Main Device Info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-[15px] font-semibold text-[var(--lc-on-surface)]">
            {device.name}
          </h3>
          {device.isOnline && (
            <span
              className="inline-block h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: 'var(--lc-connected-green)' }}
              title="Online"
              aria-label="Online"
            />
          )}
        </div>

        <p className="mt-0.5 truncate text-xs text-[var(--lc-on-surface-variant)] font-mono-tabular">
          {subtitle}
        </p>

        <div className="mt-1.5 flex items-center gap-2 text-xs text-[var(--lc-on-surface-variant)]">
          <span className="font-medium" style={{ color: accentColor }}>
            {getConnectionLabel(device.connectionType)}
          </span>
          {latencyMs !== undefined && latencyMs > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular font-semibold text-[var(--lc-primary)]">
                {latencyMs >= 999 ? 'Timeout' : `${latencyMs} ms`}
              </span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">{device.rssi} dBm</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onFavoriteToggle(device);
          }}
          data-testid={`fav_button_${device.id}`}
          aria-label={device.isFavorite ? 'Remove favorite' : 'Mark as favorite'}
          className="flex h-11 w-11 items-center justify-center rounded-xl transition-colors hover:bg-[var(--lc-surface-variant)]/70 focus-visible:outline-2 focus-visible:outline-[var(--lc-primary)]"
        >
          <Star
            size={20}
            className={device.isFavorite ? 'fill-[#FFB300] text-[#FFB300]' : 'text-[var(--lc-on-surface-variant)]'}
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPingClick(device);
          }}
          data-testid={`ping_button_${device.id}`}
          aria-label={`Ping ${device.name}`}
          title="Ping peer"
          className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--lc-primary)] transition-colors hover:bg-[var(--lc-primary-container)]/50 focus-visible:outline-2 focus-visible:outline-[var(--lc-primary)]"
        >
          <Activity size={20} />
        </button>
      </div>
    </div>
  );
};
