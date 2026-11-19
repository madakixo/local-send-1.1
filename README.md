# Local Connect

Peer-to-peer local network communication web application rewritten from the original Android (Kotlin + Jetpack Compose) codebase into React, TypeScript, Vite, and Tailwind CSS.

## Features

- **Radar & Device Discovery**: Interactive animated radar scanner displaying nearby peers by transport type (`Wi-Fi NSD`, `LAN TCP`, `Bluetooth`, `Virtual Sandbox`), transport filter tabs, manual IP connection dialog, favorite pinning, and live latency pings.
- **Virtual Sandbox Mode**: Built-in simulated peer nodes (`MacBook Pro M3`, `Galaxy Tab S9`, `Linux NAS Server`) with automated echo, ping, and file-transfer replies for immediate offline testing.
- **Cross-Tab Browser P2P**: Automatic peer discovery, text chat, ping/pong latency measurement, and file transfer across multiple open browser tabs via `BroadcastChannel`.
- **P2P Chat & File Sharing**: Real-time message feed with delivery status indicators (`Sending`, `Sent`, `Delivered`, `Failed`), local file attachments with download links, and persistent chat history in `localStorage`.
- **File Transfers Queue**: Summary metrics (`Transferred Data` in MB, `Files Sent/Received`) and per-transfer progress tracking.
- **Network Diagnostics**: Local network interface readout and asynchronous LAN subnet IP range scanner.
- **Settings**: Customizable peer display name and Virtual Sandbox toggle persisted locally.

## Development

```bash
npm install
npm run dev
```

## Build & Lint

```bash
npm run build
npm run lint
```
