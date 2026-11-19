import { ChatMessage, DeviceItem } from '../types/models';

const STORAGE_KEYS = {
  DEVICES: 'local_connect_devices_v1',
  MESSAGES: 'local_connect_messages_v1',
  DEVICE_NAME: 'local_connect_device_name_v1',
  VIRTUAL_MODE: 'local_connect_virtual_mode_v1',
} as const;

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadSavedDevices(): DeviceItem[] {
  return safeReadJson<DeviceItem[]>(STORAGE_KEYS.DEVICES, []);
}

export function saveOrUpdateDevice(device: DeviceItem): DeviceItem[] {
  const existing = loadSavedDevices();
  const idx = existing.findIndex((d) => d.id === device.id);
  const next = [...existing];
  if (idx >= 0) {
    next[idx] = device;
  } else {
    next.unshift(device);
  }
  safeWriteJson(STORAGE_KEYS.DEVICES, next);
  return next;
}

export function loadAllMessages(): ChatMessage[] {
  return safeReadJson<ChatMessage[]>(STORAGE_KEYS.MESSAGES, []);
}

export function loadMessagesForPeer(peerId: string): ChatMessage[] {
  return loadAllMessages()
    .filter((m) => m.peerId === peerId)
    .sort((a, b) => a.timestamp - b.timestamp);
}

export function insertMessage(message: ChatMessage): void {
  const existing = loadAllMessages();
  const idx = existing.findIndex((m) => m.id === message.id);
  if (idx >= 0) {
    existing[idx] = message;
  } else {
    existing.push(message);
  }
  safeWriteJson(STORAGE_KEYS.MESSAGES, existing);
}

export function updateMessageStatusInStorage(
  id: string,
  status: ChatMessage['status'],
): void {
  const existing = loadAllMessages();
  const next = existing.map((m) => (m.id === id ? { ...m, status } : m));
  safeWriteJson(STORAGE_KEYS.MESSAGES, next);
}

export function clearChatHistoryForPeer(peerId: string): void {
  const existing = loadAllMessages();
  const next = existing.filter((m) => m.peerId !== peerId);
  safeWriteJson(STORAGE_KEYS.MESSAGES, next);
}

export function loadDeviceName(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.DEVICE_NAME) || 'LocalConnect Node';
  } catch {
    return 'LocalConnect Node';
  }
}

export function saveDeviceName(name: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.DEVICE_NAME, name);
  } catch {
    // Ignore
  }
}

export function loadVirtualMode(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.VIRTUAL_MODE);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function saveVirtualMode(enabled: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.VIRTUAL_MODE, String(enabled));
  } catch {
    // Ignore
  }
}
