import {
  ChatMessage,
  ConnectionType,
  DeviceItem,
  MessageStatus,
  MessageType,
} from '../types/models';

export const DEFAULT_VIRTUAL_DEVICES: DeviceItem[] = [
  {
    id: 'virt_macbook',
    name: 'MacBook Pro M3 (Wi-Fi 6)',
    connectionType: ConnectionType.VIRTUAL,
    ipAddress: '192.168.1.102',
    port: 8888,
    macAddress: 'F4:D4:88:A1:B2:C3',
    rssi: -38,
    isOnline: true,
    isFavorite: true,
    lastSeenTimestamp: Date.now(),
  },
  {
    id: 'virt_tab',
    name: 'Galaxy Tab S9 (Bluetooth)',
    connectionType: ConnectionType.VIRTUAL,
    ipAddress: '192.168.1.115',
    port: 8888,
    macAddress: 'DC:A6:32:44:55:66',
    rssi: -48,
    isOnline: true,
    isFavorite: false,
    lastSeenTimestamp: Date.now(),
  },
  {
    id: 'virt_server',
    name: 'Linux NAS Server (Wi-Fi)',
    connectionType: ConnectionType.VIRTUAL,
    ipAddress: '192.168.1.150',
    port: 8888,
    macAddress: '00:1A:2B:3C:4D:5E',
    rssi: -52,
    isOnline: true,
    isFavorite: true,
    lastSeenTimestamp: Date.now(),
  },
];

export function buildSimulatedMessageReply(
  device: DeviceItem | undefined,
  peerId: string,
  content: string,
): ChatMessage {
  const peerName = device?.name ?? 'Virtual Node';
  const lower = content.toLowerCase();

  let replyContent: string;
  if (lower.includes('ping')) {
    replyContent = `PONG! Latency: 12 ms | RSSI: ${device?.rssi ?? -40} dBm`;
  } else if (lower.includes('file')) {
    replyContent = 'Received your file request! Ready for high-speed P2P socket stream.';
  } else if (lower.includes('hello') || lower.includes('hi')) {
    replyContent = `Hello! Local Link connected to ${peerName} over ${device?.connectionType ?? 'LAN'}`;
  } else {
    replyContent = `[${peerName} Echo] Received: "${content}"`;
  }

  return {
    id: crypto.randomUUID(),
    peerId,
    senderName: peerName,
    content: replyContent,
    messageType: MessageType.TEXT,
    fileSizeBytes: 0,
    timestamp: Date.now(),
    isFromMe: false,
    status: MessageStatus.DELIVERED,
  };
}

export function buildSimulatedFileReply(
  device: DeviceItem | undefined,
  peerId: string,
  fileName: string,
  fileSizeBytes: number,
): ChatMessage {
  const peerName = device?.name ?? 'Virtual Node';
  return {
    id: crypto.randomUUID(),
    peerId,
    senderName: peerName,
    content: `File "${fileName}" (${Math.floor(fileSizeBytes / 1024)} KB) received and saved in local downloads!`,
    messageType: MessageType.TEXT,
    fileSizeBytes: 0,
    timestamp: Date.now(),
    isFromMe: false,
    status: MessageStatus.DELIVERED,
  };
}
