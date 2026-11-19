export enum ConnectionType {
  WIFI_NSD = 'WIFI_NSD',
  WIFI_DIRECT_IP = 'WIFI_DIRECT_IP',
  BLUETOOTH = 'BLUETOOTH',
  VIRTUAL = 'VIRTUAL',
}

export enum MessageType {
  TEXT = 'TEXT',
  FILE = 'FILE',
  IMAGE = 'IMAGE',
  SYSTEM = 'SYSTEM',
  PING = 'PING',
}

export enum MessageStatus {
  SENDING = 'SENDING',
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
}

export interface DeviceItem {
  id: string;
  name: string;
  connectionType: ConnectionType;
  ipAddress?: string | null;
  port: number;
  macAddress?: string | null;
  rssi: number;
  isOnline: boolean;
  isFavorite: boolean;
  lastSeenTimestamp: number;
  serviceName?: string | null;
}

export interface ChatMessage {
  id: string;
  peerId: string;
  senderName: string;
  content: string;
  messageType: MessageType;
  fileName?: string | null;
  fileSizeBytes: number;
  fileLocalPath?: string | null;
  fileDownloadUrl?: string | null;
  timestamp: number;
  isFromMe: boolean;
  status: MessageStatus;
  latencyMs?: number | null;
}

export interface NetworkFrame {
  type: 'HANDSHAKE' | 'TEXT' | 'FILE' | 'FILE_HEADER' | 'FILE_CHUNK' | 'PING' | 'PONG';
  senderId: string;
  senderName: string;
  targetPeerId?: string;
  content?: string | null;
  fileName?: string | null;
  fileSizeBytes?: number | null;
  timestamp: number;
  payloadBase64?: string | null;
}

export interface LocalNetworkDetails {
  ipAddress: string;
  subnetMask: string;
  broadcastIp: string;
  wifiSsid: string;
  isWifiConnected: boolean;
  isBluetoothEnabled: boolean;
  activePort: number;
  macAddress: string;
}

export interface FileTransferProgress {
  transferId: string;
  fileName: string;
  peerName: string;
  totalBytes: number;
  bytesTransferred: number;
  isIncoming: boolean;
  speedKbps: number;
  isCompleted: boolean;
  isFailed: boolean;
  filePath?: string | null;
}

export interface PingResult {
  ip: string;
  isReachable: boolean;
  latencyMs: number;
  hostname?: string;
}

export type DeviceFilter = 'ALL' | 'WIFI' | 'BLUETOOTH' | 'VIRTUAL';

export type AppRoute = 'devices' | 'chat' | 'transfers' | 'diagnostics' | 'settings';
