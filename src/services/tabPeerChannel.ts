import {
  ChatMessage,
  ConnectionType,
  DeviceItem,
  MessageStatus,
  MessageType,
} from '../types/models';

const CHANNEL_NAME = 'local_connect_p2p_v1';

type ChannelPacket =
  | {
      kind: 'ANNOUNCE';
      nodeId: string;
      name: string;
      port: number;
      timestamp: number;
    }
  | {
      kind: 'TEXT';
      id: string;
      fromId: string;
      fromName: string;
      toId: string;
      content: string;
      timestamp: number;
    }
  | {
      kind: 'FILE';
      id: string;
      fromId: string;
      fromName: string;
      toId: string;
      fileName: string;
      fileSizeBytes: number;
      dataUrl?: string;
      timestamp: number;
    }
  | {
      kind: 'PING';
      pingId: string;
      fromId: string;
      toId: string;
      sentAt: number;
    }
  | {
      kind: 'PONG';
      pingId: string;
      fromId: string;
      toId: string;
      sentAt: number;
    };

export interface TabPeerCallbacks {
  onPeersUpdated: (peers: DeviceItem[]) => void;
  onIncomingMessage: (msg: ChatMessage) => void;
  onPongReceived: (peerId: string, latencyMs: number) => void;
}

export class TabPeerChannel {
  private channel: BroadcastChannel | null = null;
  private readonly selfId: string;
  private selfName: string;
  private readonly peers = new Map<string, DeviceItem>();
  private callbacks: TabPeerCallbacks;
  private heartbeatTimer: number | null = null;

  constructor(initialName: string, callbacks: TabPeerCallbacks) {
    this.selfId = `tab_${crypto.randomUUID().slice(0, 8)}`;
    this.selfName = initialName;
    this.callbacks = callbacks;

    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
      this.channel.onmessage = (event: MessageEvent<ChannelPacket>) => {
        this.handlePacket(event.data);
      };
      this.announce();
      this.heartbeatTimer = window.setInterval(() => this.announce(), 5000);
    }
  }

  public updateName(name: string): void {
    this.selfName = name;
    this.announce();
  }

  public announce(): void {
    this.post({
      kind: 'ANNOUNCE',
      nodeId: this.selfId,
      name: this.selfName,
      port: 8888,
      timestamp: Date.now(),
    });
  }

  public sendText(targetPeerId: string, content: string): boolean {
    if (!this.channel) return false;
    this.post({
      kind: 'TEXT',
      id: crypto.randomUUID(),
      fromId: this.selfId,
      fromName: this.selfName,
      toId: targetPeerId,
      content,
      timestamp: Date.now(),
    });
    return true;
  }

  public sendFile(
    targetPeerId: string,
    fileName: string,
    fileSizeBytes: number,
    dataUrl?: string,
  ): boolean {
    if (!this.channel) return false;
    this.post({
      kind: 'FILE',
      id: crypto.randomUUID(),
      fromId: this.selfId,
      fromName: this.selfName,
      toId: targetPeerId,
      fileName,
      fileSizeBytes,
      dataUrl,
      timestamp: Date.now(),
    });
    return true;
  }

  public sendPing(targetPeerId: string): boolean {
    if (!this.channel) return false;
    this.post({
      kind: 'PING',
      pingId: crypto.randomUUID(),
      fromId: this.selfId,
      toId: targetPeerId,
      sentAt: performance.now(),
    });
    return true;
  }

  private post(packet: ChannelPacket): void {
    try {
      this.channel?.postMessage(packet);
    } catch {
      // Ignore closed channel
    }
  }

  private handlePacket(packet: ChannelPacket): void {
    if (!packet || typeof packet !== 'object') return;

    if (packet.kind === 'ANNOUNCE' && packet.nodeId !== this.selfId) {
      const peer: DeviceItem = {
        id: packet.nodeId,
        name: packet.name,
        connectionType: ConnectionType.WIFI_NSD,
        ipAddress: '192.168.1.108',
        port: packet.port,
        rssi: -34,
        isOnline: true,
        isFavorite: false,
        lastSeenTimestamp: packet.timestamp,
        serviceName: `LocalConnect_${packet.name}`,
      };
      this.peers.set(peer.id, peer);
      this.callbacks.onPeersUpdated(Array.from(this.peers.values()));
      return;
    }

    if (packet.kind === 'TEXT' && packet.toId === this.selfId) {
      this.callbacks.onIncomingMessage({
        id: packet.id,
        peerId: packet.fromId,
        senderName: packet.fromName,
        content: packet.content,
        messageType: MessageType.TEXT,
        fileSizeBytes: 0,
        timestamp: packet.timestamp,
        isFromMe: false,
        status: MessageStatus.DELIVERED,
      });
      return;
    }

    if (packet.kind === 'FILE' && packet.toId === this.selfId) {
      this.callbacks.onIncomingMessage({
        id: packet.id,
        peerId: packet.fromId,
        senderName: packet.fromName,
        content: `Received file: ${packet.fileName}`,
        messageType: MessageType.FILE,
        fileName: packet.fileName,
        fileSizeBytes: packet.fileSizeBytes,
        fileDownloadUrl: packet.dataUrl ?? null,
        timestamp: packet.timestamp,
        isFromMe: false,
        status: MessageStatus.DELIVERED,
      });
      return;
    }

    if (packet.kind === 'PING' && packet.toId === this.selfId) {
      this.post({
        kind: 'PONG',
        pingId: packet.pingId,
        fromId: this.selfId,
        toId: packet.fromId,
        sentAt: packet.sentAt,
      });
      return;
    }

    if (packet.kind === 'PONG' && packet.toId === this.selfId) {
      const rtt = Math.max(1, Math.round(performance.now() - packet.sentAt));
      this.callbacks.onPongReceived(packet.fromId, rtt);
    }
  }

  public dispose(): void {
    if (this.heartbeatTimer !== null) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    this.channel?.close();
    this.channel = null;
  }
}
