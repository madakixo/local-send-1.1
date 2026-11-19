import { LocalNetworkDetails } from '../types/models';

export function getBroadcastIp(ipAddress: string): string {
  const parts = ipAddress.split('.');
  if (parts.length === 4) {
    return `${parts[0]}.${parts[1]}.${parts[2]}.255`;
  }
  return '255.255.255.255';
}

export function getSubnetIps(ipAddress: string): string[] {
  const parts = ipAddress.split('.');
  if (parts.length === 4 && parts[0] !== '127') {
    const prefix = `${parts[0]}.${parts[1]}.${parts[2]}.`;
    const list: string[] = [];
    for (let i = 1; i <= 254; i++) {
      list.push(`${prefix}${i}`);
    }
    return list;
  }
  return [];
}

interface NetworkInformationLike {
  type?: string;
  effectiveType?: string;
}

export function getLocalNetworkDetails(activePort = 8888): LocalNetworkDetails {
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & {
    connection?: NetworkInformationLike;
    bluetooth?: unknown;
  }) : undefined;

  const connType = nav?.connection?.type;
  const isWifiConnected = isOnline && (connType === 'wifi' || connType === undefined);
  const ipAddress = isOnline ? '192.168.1.100' : '127.0.0.1';
  const wifiSsid = isOnline
    ? connType === 'cellular'
      ? 'Cellular / NAT Bridge'
      : 'Local Wi-Fi Network'
    : 'Disconnected / Offline';

  return {
    ipAddress,
    subnetMask: '255.255.255.0',
    broadcastIp: getBroadcastIp(ipAddress),
    wifiSsid,
    isWifiConnected,
    isBluetoothEnabled: Boolean(nav?.bluetooth),
    activePort,
    macAddress: '02:00:00:00:00:00',
  };
}
