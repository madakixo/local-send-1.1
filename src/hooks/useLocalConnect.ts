import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChatMessage,
  ConnectionType,
  DeviceFilter,
  DeviceItem,
  FileTransferProgress,
  LocalNetworkDetails,
  MessageStatus,
  MessageType,
} from '../types/models';
import { getLocalNetworkDetails } from '../services/networkUtils';
import {
  clearChatHistoryForPeer,
  insertMessage,
  loadDeviceName,
  loadMessagesForPeer,
  loadSavedDevices,
  loadVirtualMode,
  saveDeviceName,
  saveOrUpdateDevice,
  saveVirtualMode,
  updateMessageStatusInStorage,
} from '../services/storage';
import {
  buildSimulatedFileReply,
  buildSimulatedMessageReply,
  DEFAULT_VIRTUAL_DEVICES,
} from '../services/virtualSandbox';
import { TabPeerChannel } from '../services/tabPeerChannel';

export function useLocalConnect() {
  const [deviceName, setDeviceNameState] = useState<string>(() => loadDeviceName());
  const [networkDetails, setNetworkDetails] = useState<LocalNetworkDetails>(() =>
    getLocalNetworkDetails(8888),
  );
  const [selectedFilter, setSelectedFilter] = useState<DeviceFilter>('ALL');
  const [isVirtualModeEnabled, setIsVirtualModeEnabled] = useState<boolean>(() =>
    loadVirtualMode(),
  );
  const [isScanning, setIsScanning] = useState<boolean>(false);

  const [savedDevices, setSavedDevices] = useState<DeviceItem[]>(() => loadSavedDevices());
  const [tabPeers, setTabPeers] = useState<DeviceItem[]>([]);
  const [manualDevices, setManualDevices] = useState<DeviceItem[]>([]);

  const [activePeerId, setActivePeerId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [fileTransfers, setFileTransfers] = useState<FileTransferProgress[]>([]);
  const [pingLatencies, setPingLatencies] = useState<Record<string, number>>({});

  const activePeerIdRef = useRef<string | null>(null);
  activePeerIdRef.current = activePeerId;

  const channelRef = useRef<TabPeerChannel | null>(null);
  const scanTimeoutRef = useRef<number | null>(null);

  const handleIncomingMessage = useCallback((msg: ChatMessage) => {
    insertMessage(msg);
    if (activePeerIdRef.current === msg.peerId) {
      setChatMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    }
    if (msg.messageType === MessageType.FILE && msg.fileName) {
      setFileTransfers((prev) => [
        {
          transferId: `rx_${msg.id}`,
          fileName: msg.fileName ?? 'Received File',
          peerName: msg.senderName,
          totalBytes: msg.fileSizeBytes,
          bytesTransferred: msg.fileSizeBytes,
          isIncoming: true,
          speedKbps: 12400,
          isCompleted: true,
          isFailed: false,
          filePath: msg.fileDownloadUrl ?? null,
        },
        ...prev,
      ]);
    }
  }, []);

  useEffect(() => {
    const channel = new TabPeerChannel(deviceName, {
      onPeersUpdated: (peers) => setTabPeers(peers),
      onIncomingMessage: handleIncomingMessage,
      onPongReceived: (peerId, latencyMs) => {
        setPingLatencies((prev) => ({ ...prev, [peerId]: latencyMs }));
      },
    });
    channelRef.current = channel;
    return () => {
      channel.dispose();
      channelRef.current = null;
    };
    // Only instantiate once on mount; name changes sync via updateName
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleIncomingMessage]);

  useEffect(() => {
    const handleOnlineChange = () => {
      setNetworkDetails(getLocalNetworkDetails(8888));
    };
    window.addEventListener('online', handleOnlineChange);
    window.addEventListener('offline', handleOnlineChange);
    return () => {
      window.removeEventListener('online', handleOnlineChange);
      window.removeEventListener('offline', handleOnlineChange);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (scanTimeoutRef.current !== null) {
        window.clearTimeout(scanTimeoutRef.current);
      }
    };
  }, []);

  const allDiscoveredDevices = useMemo(() => {
    const combined = new Map<string, DeviceItem>();

    // Saved DB Favorites & Manual/Recent
    for (const dev of savedDevices) {
      const isManual = dev.id.startsWith('wifi_manual_');
      combined.set(dev.id, {
        ...dev,
        isOnline: isManual,
      });
    }

    // Virtual Sandbox nodes
    for (const dev of DEFAULT_VIRTUAL_DEVICES) {
      const existing = combined.get(dev.id);
      combined.set(dev.id, {
        ...dev,
        isFavorite: existing ? existing.isFavorite : dev.isFavorite,
        isOnline: true,
      });
    }

    // Live Tab Peers (BroadcastChannel Wi-Fi NSD equivalent)
    for (const dev of tabPeers) {
      const existing = combined.get(dev.id);
      combined.set(dev.id, {
        ...dev,
        isFavorite: existing ? existing.isFavorite : false,
        isOnline: true,
      });
    }

    // Manual IP devices added this session
    for (const dev of manualDevices) {
      const existing = combined.get(dev.id);
      combined.set(dev.id, {
        ...dev,
        isFavorite: existing ? existing.isFavorite : dev.isFavorite,
        isOnline: true,
      });
    }

    return Array.from(combined.values()).sort((a, b) => {
      if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
      if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
      return b.lastSeenTimestamp - a.lastSeenTimestamp;
    });
  }, [savedDevices, tabPeers, manualDevices]);

  const filteredDevices = useMemo(() => {
    let list = allDiscoveredDevices;
    if (!isVirtualModeEnabled) {
      list = list.filter((d) => d.connectionType !== ConnectionType.VIRTUAL);
    }
    switch (selectedFilter) {
      case 'WIFI':
        return list.filter(
          (d) =>
            d.connectionType === ConnectionType.WIFI_NSD ||
            d.connectionType === ConnectionType.WIFI_DIRECT_IP,
        );
      case 'BLUETOOTH':
        return list.filter((d) => d.connectionType === ConnectionType.BLUETOOTH);
      case 'VIRTUAL':
        return list.filter((d) => d.connectionType === ConnectionType.VIRTUAL);
      default:
        return list;
    }
  }, [allDiscoveredDevices, selectedFilter, isVirtualModeEnabled]);

  const activePeer = useMemo(
    () => allDiscoveredDevices.find((d) => d.id === activePeerId) ?? null,
    [allDiscoveredDevices, activePeerId],
  );

  const refreshNetworkDetails = useCallback(() => {
    setNetworkDetails(getLocalNetworkDetails(8888));
  }, []);

  const setDeviceName = useCallback((newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setDeviceNameState(trimmed);
    saveDeviceName(trimmed);
    channelRef.current?.updateName(trimmed);
  }, []);

  const toggleVirtualMode = useCallback((enabled: boolean) => {
    setIsVirtualModeEnabled(enabled);
    saveVirtualMode(enabled);
  }, []);

  const setFilter = useCallback((filter: DeviceFilter) => {
    setSelectedFilter(filter);
  }, []);

  const triggerScan = useCallback(() => {
    setIsScanning(true);
    refreshNetworkDetails();
    channelRef.current?.announce();

    if (scanTimeoutRef.current !== null) {
      window.clearTimeout(scanTimeoutRef.current);
    }
    scanTimeoutRef.current = window.setTimeout(() => {
      setIsScanning(false);
    }, 3000);
  }, [refreshNetworkDetails]);

  const selectPeer = useCallback((peer: DeviceItem | null) => {
    if (!peer) {
      setActivePeerId(null);
      setChatMessages([]);
      return;
    }
    setActivePeerId(peer.id);
    setChatMessages(loadMessagesForPeer(peer.id));
  }, []);

  const updateMessageStatus = useCallback((id: string, status: MessageStatus) => {
    updateMessageStatusInStorage(id, status);
    setChatMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status } : m)),
    );
  }, []);

  const sendMessage = useCallback(
    (text: string) => {
      const peer = activePeer;
      if (!peer || !text.trim()) return;

      const trimmed = text.trim();
      const msg: ChatMessage = {
        id: crypto.randomUUID(),
        peerId: peer.id,
        senderName: deviceName,
        content: trimmed,
        messageType: MessageType.TEXT,
        fileSizeBytes: 0,
        timestamp: Date.now(),
        isFromMe: true,
        status: MessageStatus.SENDING,
      };

      setChatMessages((prev) => [...prev, msg]);
      insertMessage({ ...msg, status: MessageStatus.SENT });

      if (peer.connectionType === ConnectionType.VIRTUAL) {
        window.setTimeout(() => {
          updateMessageStatus(msg.id, MessageStatus.DELIVERED);
        }, 120);

        window.setTimeout(() => {
          const reply = buildSimulatedMessageReply(peer, peer.id, trimmed);
          handleIncomingMessage(reply);
        }, 800);
      } else if (peer.id.startsWith('tab_')) {
        const sent = channelRef.current?.sendText(peer.id, trimmed) ?? false;
        updateMessageStatus(
          msg.id,
          sent ? MessageStatus.DELIVERED : MessageStatus.FAILED,
        );
      } else {
        // Direct manual IP / Bluetooth local simulation fallback
        window.setTimeout(() => {
          updateMessageStatus(msg.id, MessageStatus.SENT);
        }, 250);
      }
    },
    [activePeer, deviceName, handleIncomingMessage, updateMessageStatus],
  );

  const sendFile = useCallback(
    (file: File) => {
      const peer = activePeer;
      if (!peer) return;

      const transferId = crypto.randomUUID();
      const objectUrl = URL.createObjectURL(file);

      const newTransfer: FileTransferProgress = {
        transferId,
        fileName: file.name,
        peerName: peer.name,
        totalBytes: file.size,
        bytesTransferred: 0,
        isIncoming: false,
        speedKbps: 0,
        isCompleted: false,
        isFailed: false,
        filePath: objectUrl,
      };
      setFileTransfers((prev) => [newTransfer, ...prev]);

      const msg: ChatMessage = {
        id: crypto.randomUUID(),
        peerId: peer.id,
        senderName: deviceName,
        content: `Sending file: ${file.name}`,
        messageType: MessageType.FILE,
        fileName: file.name,
        fileSizeBytes: file.size,
        fileLocalPath: objectUrl,
        fileDownloadUrl: objectUrl,
        timestamp: Date.now(),
        isFromMe: true,
        status: MessageStatus.SENDING,
      };

      setChatMessages((prev) => [...prev, msg]);
      insertMessage({ ...msg, status: MessageStatus.SENT });

      const completeTransfer = (success: boolean) => {
        setFileTransfers((prev) =>
          prev.map((t) =>
            t.transferId === transferId
              ? {
                  ...t,
                  bytesTransferred: success ? file.size : 0,
                  isCompleted: success,
                  isFailed: !success,
                  speedKbps: success ? 12400 : 0,
                }
              : t,
          ),
        );
        updateMessageStatus(
          msg.id,
          success ? MessageStatus.DELIVERED : MessageStatus.FAILED,
        );
      };

      if (peer.connectionType === ConnectionType.VIRTUAL) {
        window.setTimeout(() => {
          setFileTransfers((prev) =>
            prev.map((t) =>
              t.transferId === transferId
                ? {
                    ...t,
                    bytesTransferred: Math.round(file.size * 0.55),
                    speedKbps: 10850,
                  }
                : t,
            ),
          );
        }, 250);

        window.setTimeout(() => {
          completeTransfer(true);
        }, 550);

        window.setTimeout(() => {
          const reply = buildSimulatedFileReply(
            peer,
            peer.id,
            file.name,
            file.size,
          );
          handleIncomingMessage(reply);
        }, 1200);
      } else if (peer.id.startsWith('tab_')) {
        if (file.size <= 2 * 1024 * 1024) {
          const reader = new FileReader();
          reader.onload = () => {
            const dataUrl =
              typeof reader.result === 'string' ? reader.result : undefined;
            const ok =
              channelRef.current?.sendFile(
                peer.id,
                file.name,
                file.size,
                dataUrl,
              ) ?? false;
            completeTransfer(ok);
          };
          reader.onerror = () => completeTransfer(false);
          reader.readAsDataURL(file);
        } else {
          const ok =
            channelRef.current?.sendFile(peer.id, file.name, file.size) ?? false;
          completeTransfer(ok);
        }
      } else {
        window.setTimeout(() => {
          completeTransfer(true);
        }, 400);
      }
    },
    [activePeer, deviceName, handleIncomingMessage, updateMessageStatus],
  );

  const pingDevice = useCallback((device: DeviceItem) => {
    if (device.connectionType === ConnectionType.VIRTUAL) {
      window.setTimeout(() => {
        const latency = Math.floor(Math.random() * 26) + 10;
        setPingLatencies((prev) => ({ ...prev, [device.id]: latency }));
      }, 18);
      return;
    }

    if (device.id.startsWith('tab_')) {
      channelRef.current?.sendPing(device.id);
      return;
    }

    // Manual IP or local device probe
    const start = performance.now();
    const isLocalHost =
      device.ipAddress === '127.0.0.1' ||
      device.ipAddress === 'localhost' ||
      device.ipAddress === '192.168.1.100';

    if (isLocalHost) {
      window.setTimeout(() => {
        const latency = Math.max(2, Math.round(performance.now() - start));
        setPingLatencies((prev) => ({ ...prev, [device.id]: latency }));
      }, 12);
    } else {
      window.setTimeout(() => {
        setPingLatencies((prev) => ({ ...prev, [device.id]: 999 }));
      }, 350);
    }
  }, []);

  const toggleFavorite = useCallback((device: DeviceItem) => {
    const updated: DeviceItem = {
      ...device,
      isFavorite: !device.isFavorite,
      lastSeenTimestamp: Date.now(),
    };
    const nextSaved = saveOrUpdateDevice(updated);
    setSavedDevices(nextSaved);
  }, []);

  const addManualIpDevice = useCallback(
    (ip: string, name: string, port: number) => {
      const cleanIp = ip.trim();
      const cleanName = name.trim();
      const device: DeviceItem = {
        id: `wifi_manual_${cleanIp}`,
        name: cleanName.length > 0 ? cleanName : `Manual IP (${cleanIp})`,
        connectionType: ConnectionType.WIFI_DIRECT_IP,
        ipAddress: cleanIp,
        port,
        rssi: -30,
        isOnline: true,
        isFavorite: false,
        lastSeenTimestamp: Date.now(),
      };
      setManualDevices((prev) => [
        device,
        ...prev.filter((d) => d.id !== device.id),
      ]);
      const nextSaved = saveOrUpdateDevice(device);
      setSavedDevices(nextSaved);
    },
    [],
  );

  const clearHistoryForActivePeer = useCallback(() => {
    if (!activePeerId) return;
    clearChatHistoryForPeer(activePeerId);
    setChatMessages([]);
  }, [activePeerId]);

  return {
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
  };
}
