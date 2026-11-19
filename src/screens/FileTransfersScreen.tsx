import React from 'react';
import {
  CheckCircle2,
  Download,
  FolderArchive,
  Upload,
} from 'lucide-react';
import { FileTransferProgress } from '../types/models';

interface FileTransfersScreenProps {
  transfers: FileTransferProgress[];
}

export const FileTransfersScreen: React.FC<FileTransfersScreenProps> = ({
  transfers,
}) => {
  const totalTransferredBytes = transfers.reduce(
    (sum, item) => sum + (item.isCompleted ? item.totalBytes : item.bytesTransferred),
    0,
  );
  const completedCount = transfers.filter((item) => item.isCompleted).length;

  return (
    <div className="flex h-full flex-col">
      <header className="border-b border-[var(--lc-border)] bg-[var(--lc-surface)]/90 px-4 py-3.5 backdrop-blur-md md:px-6">
        <h1 className="text-lg font-bold text-[var(--lc-on-surface)]">
          P2P File Transfers
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto flex max-w-4xl flex-col gap-5">
          {/* Summary Card */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[var(--lc-primary-container)] p-5 text-[var(--lc-on-primary-container)]">
            <div>
              <div className="text-xs font-medium opacity-80">
                Transferred Data
              </div>
              <div className="mt-0.5 text-3xl font-bold font-mono-tabular">
                {(totalTransferredBytes / (1024 * 1024)).toFixed(2)} MB
              </div>
            </div>

            <div className="text-left sm:text-right">
              <div className="text-xs font-medium opacity-80">
                Files Sent/Received
              </div>
              <div className="mt-0.5 text-xl font-bold font-mono-tabular">
                {completedCount} Files
              </div>
            </div>
          </div>

          {transfers.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--lc-border)] bg-[var(--lc-surface)]/60 px-6 py-16 text-center">
              <FolderArchive
                size={48}
                className="text-[var(--lc-on-surface-variant)] opacity-75"
              />
              <h2 className="mt-3 text-base font-bold text-[var(--lc-on-surface)]">
                No Active File Transfers
              </h2>
              <p className="mt-1 text-sm text-[var(--lc-on-surface-variant)]">
                Select a peer from Radar to send files
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {transfers.map((item) => {
                const progress =
                  item.totalBytes > 0
                    ? Math.min(100, Math.round((item.bytesTransferred / item.totalBytes) * 100))
                    : 0;

                return (
                  <div
                    key={item.transferId}
                    data-testid={`transfer_card_${item.transferId}`}
                    className="rounded-2xl border border-[var(--lc-border)] bg-[var(--lc-surface)] p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--lc-primary-container)]/50 text-[var(--lc-primary)]">
                        {item.isIncoming ? <Download size={20} /> : <Upload size={20} />}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold text-[var(--lc-on-surface)]">
                          {item.fileName}
                        </h3>
                        <p className="truncate text-xs text-[var(--lc-on-surface-variant)]">
                          Peer: {item.peerName} · {item.isIncoming ? 'Incoming' : 'Outgoing'}
                        </p>
                      </div>

                      {item.isCompleted && (
                        <CheckCircle2
                          size={20}
                          className="shrink-0 text-[var(--lc-primary)]"
                          aria-label="Completed"
                        />
                      )}
                    </div>

                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--lc-surface-variant)]">
                      <div
                        className="h-full rounded-full bg-[var(--lc-primary)] transition-all duration-200"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <div className="mt-2 flex items-center justify-between text-xs font-mono-tabular">
                      <span className="text-[var(--lc-on-surface-variant)]">
                        {Math.round(item.bytesTransferred / 1024)} KB /{' '}
                        {Math.round(item.totalBytes / 1024)} KB
                      </span>

                      <span
                        className={`font-semibold ${
                          item.isCompleted
                            ? 'text-[var(--lc-primary)]'
                            : item.isFailed
                              ? 'text-[var(--lc-disconnected-red)]'
                              : 'text-[var(--lc-on-surface-variant)]'
                        }`}
                      >
                        {item.isCompleted
                          ? '100% Completed'
                          : item.isFailed
                            ? 'Failed'
                            : `${item.speedKbps.toFixed(1)} KB/s`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
