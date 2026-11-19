import React, { useEffect, useRef, useState } from 'react';
import { ConnectionType, DeviceItem } from '../types/models';

interface RadarScannerViewProps {
  devices: DeviceItem[];
  isScanning: boolean;
  onDeviceClick: (device: DeviceItem) => void;
}

interface NodeHitTarget {
  device: DeviceItem;
  x: number;
  y: number;
  radius: number;
}

export const RadarScannerView: React.FC<RadarScannerViewProps> = ({
  devices,
  isScanning,
  onDeviceClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hitTargetsRef = useRef<NodeHitTarget[]>([]);
  const [hoveredDevice, setHoveredDevice] = useState<{
    device: DeviceItem;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animFrameId = 0;
    const startTime = performance.now();

    const getThemeColor = (varName: string, fallback: string) => {
      const val = getComputedStyle(document.documentElement)
        .getPropertyValue(varName)
        .trim();
      return val || fallback;
    };

    const draw = (now: number) => {
      const rect = container.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      if (width === 0 || height === 0) {
        animFrameId = requestAnimationFrame(draw);
        return;
      }

      const dpr = window.devicePixelRatio || 1;
      if (
        canvas.width !== Math.round(width * dpr) ||
        canvas.height !== Math.round(height * dpr)
      ) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const primaryColor = getThemeColor('--lc-primary', '#006689');
      const wifiColor = getThemeColor('--lc-wifi-blue', '#0288D1');
      const btColor = getThemeColor('--lc-bt-purple', '#7C4DFF');

      const centerX = width / 2;
      const centerY = height / 2;
      const maxRadius = Math.min(width, height) / 2.25;

      const elapsed = now - startTime;
      const sweepDeg = prefersReducedMotion ? 45 : ((elapsed / 3000) * 360) % 360;
      const pulseScale = prefersReducedMotion
        ? 0.65
        : 0.2 + ((elapsed % 2000) / 2000) * 0.8;

      // Concentric radar rings (4 rings)
      for (let i = 1; i <= 4; i++) {
        const radius = maxRadius * (i / 4);
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = primaryColor;
        ctx.globalAlpha = 0.16;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Crosshairs
      ctx.beginPath();
      ctx.moveTo(centerX - maxRadius, centerY);
      ctx.lineTo(centerX + maxRadius, centerY);
      ctx.moveTo(centerX, centerY - maxRadius);
      ctx.lineTo(centerX, centerY + maxRadius);
      ctx.strokeStyle = primaryColor;
      ctx.globalAlpha = 0.12;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Scanning pulse ring
      if (isScanning) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, maxRadius * pulseScale, 0, Math.PI * 2);
        ctx.strokeStyle = primaryColor;
        ctx.globalAlpha = (1 - pulseScale) * 0.35;
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Radar sweep wedge (90 deg arc)
      if (!prefersReducedMotion) {
        const startRad = ((sweepDeg - 90) * Math.PI) / 180;
        const endRad = (sweepDeg * Math.PI) / 180;
        const steps = 18;
        for (let s = 0; s < steps; s++) {
          const frac0 = s / steps;
          const frac1 = (s + 1) / steps;
          const a0 = startRad + (endRad - startRad) * frac0;
          const a1 = startRad + (endRad - startRad) * frac1;
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.arc(centerX, centerY, maxRadius, a0, a1);
          ctx.closePath();
          ctx.fillStyle = primaryColor;
          ctx.globalAlpha = 0.02 + frac1 * 0.24;
          ctx.fill();
        }
      }

      // Center Self Node
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(centerX, centerY, 9, 0, Math.PI * 2);
      ctx.fillStyle = primaryColor;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(centerX, centerY, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      // Orbiting Device Nodes
      const targets: NodeHitTarget[] = [];
      const count = Math.max(devices.length, 1);

      devices.forEach((device, index) => {
        const angleDeg = (index * (360 / count) + 45) % 360;
        const angleRad = (angleDeg * Math.PI) / 180;

        let distanceFactor = 0.55;
        switch (device.connectionType) {
          case ConnectionType.WIFI_NSD:
            distanceFactor = 0.45;
            break;
          case ConnectionType.WIFI_DIRECT_IP:
            distanceFactor = 0.65;
            break;
          case ConnectionType.BLUETOOTH:
            distanceFactor = 0.85;
            break;
          case ConnectionType.VIRTUAL:
            distanceFactor = 0.55;
            break;
        }

        const r = maxRadius * distanceFactor;
        const nodeX = centerX + r * Math.cos(angleRad);
        const nodeY = centerY + r * Math.sin(angleRad);
        const nodeColor =
          device.connectionType === ConnectionType.BLUETOOTH ? btColor : wifiColor;

        ctx.beginPath();
        ctx.arc(nodeX, nodeY, 13, 0, Math.PI * 2);
        ctx.fillStyle = nodeColor;
        ctx.globalAlpha = 0.25;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(nodeX, nodeY, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = nodeColor;
        ctx.globalAlpha = 1;
        ctx.fill();

        targets.push({ device, x: nodeX, y: nodeY, radius: 18 });
      });

      hitTargetsRef.current = targets;
      ctx.restore();

      if (!prefersReducedMotion) {
        animFrameId = requestAnimationFrame(draw);
      }
    };

    animFrameId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animFrameId);
    };
  }, [devices, isScanning]);

  const findHitTarget = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    return (
      hitTargetsRef.current.find(
        (t) => Math.hypot(t.x - x, t.y - y) <= t.radius,
      ) ?? null
    );
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-56 md:h-72 select-none"
      aria-label="Nearby peers radar scanner"
    >
      <canvas
        ref={canvasRef}
        className={`w-full h-full block ${hoveredDevice ? 'cursor-pointer' : 'cursor-default'}`}
        onMouseMove={(e) => {
          const hit = findHitTarget(e.clientX, e.clientY);
          if (hit) {
            setHoveredDevice({ device: hit.device, x: hit.x, y: hit.y });
          } else {
            setHoveredDevice(null);
          }
        }}
        onMouseLeave={() => setHoveredDevice(null)}
        onClick={(e) => {
          const hit = findHitTarget(e.clientX, e.clientY);
          if (hit) {
            onDeviceClick(hit.device);
          }
        }}
      />

      {hoveredDevice && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg px-2.5 py-1 text-xs font-medium shadow-md whitespace-nowrap"
          style={{
            left: hoveredDevice.x,
            top: hoveredDevice.y - 14,
            backgroundColor: 'var(--lc-on-background)',
            color: 'var(--lc-background)',
          }}
        >
          {hoveredDevice.device.name}
        </div>
      )}
    </div>
  );
};
