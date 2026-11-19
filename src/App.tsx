import React, { useState } from 'react';
import {
  Activity,
  Folder,
  Radar,
  Settings,
} from 'lucide-react';
import { AppRoute, DeviceItem } from './types/models';
import { useLocalConnect } from './hooks/useLocalConnect';
import { DevicesScreen } from './screens/DevicesScreen';
import { ChatScreen } from './screens/ChatScreen';
import { FileTransfersScreen } from './screens/FileTransfersScreen';
import { DiagnosticsScreen } from './screens/DiagnosticsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

const NAV_ITEMS: {
  route: Exclude<AppRoute, 'chat'>;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}[] = [
  { route: 'devices', label: 'Radar', icon: Radar },
  { route: 'transfers', label: 'Transfers', icon: Folder },
  { route: 'diagnostics', label: 'Diagnostics', icon: Activity },
  { route: 'settings', label: 'Settings', icon: Settings },
];

export function App() {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>('devices');
  const {
    deviceName,
    networkDetails,
    selectedFilter,
    isVirtualModeEnabled,
    isScanning,
    filteredDevices,
    allDiscoveredDevices,
    activePeer,
    chatMessages,
    fileTransfers,
    pingLatencies,
    refreshNetworkDetails,
    setDeviceName,
    toggleVirtualMode,
    setFilter,
    triggerScan,
    selectPeer,
    sendMessage,
    sendFile,
    pingDevice,
    toggleFavorite,
    addManualIpDevice,
    clearHistoryForActivePeer,
  } = useLocalConnect();

  const handleOpenPeerChat = (peer: DeviceItem) => {
    selectPeer(peer);
    setCurrentRoute('chat');
  };

  const handleNavClick = (route: Exclude<AppRoute, 'chat'>) => {
    setCurrentRoute(route);
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[var(--lc-background)] text-[var(--lc-on-background)]">
      {/* Desktop Left Navigation Rail */}
      <aside
        aria-label="Primary navigation"
        className="hidden w-60 shrink-0 flex-col border-r border-[var(--lc-border)] bg-[var(--lc-surface)] md:flex"
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-[var(--lc-border)] px-5">
          <Radar size={22} className="shrink-0 text-[var(--lc-primary)]" />
          <span className="truncate text-base font-bold tracking-tight text-[var(--lc-on-surface)]">
            Local Connect
          </span>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-3">
          {NAV_ITEMS.map(({ route, label, icon: Icon }) => {
            const isSelected =
              currentRoute === route ||
              (currentRoute === 'chat' && route === 'devices');
            return (
              <button
                key={route}
                type="button"
                data-testid={`nav_${route}_desktop`}
                onClick={() => handleNavClick(route)}
                className={`flex h-11 w-full items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[var(--lc-primary)] ${
                  isSelected
                    ? 'bg-[var(--lc-primary-container)] text-[var(--lc-on-primary-container)]'
                    : 'text-[var(--lc-on-surface-variant)] hover:bg-[var(--lc-surface-variant)]/50 hover:text-[var(--lc-on-surface)]'
                }`}
              >
                <Icon size={19} className="shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex flex-col gap-3 border-t border-[var(--lc-border)] p-4 text-xs text-[var(--lc-on-surface-variant)]">
          <PWAInstallButton compact />
          <div>
            <div className="truncate font-semibold text-[var(--lc-on-surface)]">
              {deviceName}
            </div>
            <div className="mt-0.5 truncate font-mono-tabular">
              {networkDetails.ipAddress}:{networkDetails.activePort}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Frame */}
      <main
        className={`flex min-w-0 flex-1 flex-col overflow-hidden ${
          currentRoute !== 'chat' ? 'pb-16 md:pb-0' : ''
        }`}
      >
        {currentRoute === 'devices' && (
          <DevicesScreen
            networkDetails={networkDetails}
            devices={filteredDevices}
            pingLatencies={pingLatencies}
            selectedFilter={selectedFilter}
            isScanning={isScanning}
            isVirtualModeEnabled={isVirtualModeEnabled}
            onFilterSelect={setFilter}
            onScanClick={triggerScan}
            onToggleVirtualMode={toggleVirtualMode}
            onDeviceClick={handleOpenPeerChat}
            onPingClick={pingDevice}
            onFavoriteToggle={toggleFavorite}
            onAddManualIpClick={addManualIpDevice}
          />
        )}

        {currentRoute === 'chat' && (
          <ChatScreen
            peer={activePeer}
            messages={chatMessages}
            onSendMessage={sendMessage}
            onSendFile={sendFile}
            onClearHistory={clearHistoryForActivePeer}
            onBackClick={() => setCurrentRoute('devices')}
          />
        )}

        {currentRoute === 'transfers' && (
          <FileTransfersScreen transfers={fileTransfers} />
        )}

        {currentRoute === 'diagnostics' && (
          <DiagnosticsScreen
            networkDetails={networkDetails}
            discoveredDevices={allDiscoveredDevices}
            onRefreshDetails={refreshNetworkDetails}
          />
        )}

        {currentRoute === 'settings' && (
          <SettingsScreen
            currentName={deviceName}
            isVirtualModeEnabled={isVirtualModeEnabled}
            onSaveName={setDeviceName}
            onToggleVirtualMode={toggleVirtualMode}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (hidden on Chat route) */}
      {currentRoute !== 'chat' && (
        <nav
          aria-label="Mobile navigation"
          className="fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-4 border-t border-[var(--lc-border)] bg-[var(--lc-surface)]/95 backdrop-blur-md md:hidden"
        >
          {NAV_ITEMS.map(({ route, label, icon: Icon }) => {
            const isSelected = currentRoute === route;
            return (
              <button
                key={route}
                type="button"
                data-testid={`nav_${route}`}
                onClick={() => handleNavClick(route)}
                className={`flex flex-col items-center justify-center gap-1 transition-colors focus-visible:outline-2 focus-visible:outline-[var(--lc-primary)] ${
                  isSelected
                    ? 'text-[var(--lc-primary)]'
                    : 'text-[var(--lc-on-surface-variant)]'
                }`}
              >
                <Icon size={21} />
                <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      <OfflineIndicator />
    </div>
  );
}

export default App;
