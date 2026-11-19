import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bluetooth,
  Check,
  CheckCheck,
  Clock,
  Download,
  FileText,
  MonitorSmartphone,
  Paperclip,
  Send,
  Trash2,
  Wifi,
} from 'lucide-react';
import {
  ChatMessage,
  ConnectionType,
  DeviceItem,
  MessageStatus,
  MessageType,
} from '../types/models';

interface ChatScreenProps {
  peer: DeviceItem | null;
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onSendFile: (file: File) => void;
  onClearHistory: () => void;
  onBackClick: () => void;
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  peer,
  messages,
  onSendMessage,
  onSendFile,
  onClearHistory,
  onBackClick,
}) => {
  const [textInput, setTextInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  if (!peer) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center">
        <p className="text-sm text-[var(--lc-on-surface-variant)]">
          No peer selected for chat.
        </p>
        <button
          type="button"
          onClick={onBackClick}
          className="mt-4 h-11 rounded-xl bg-[var(--lc-primary)] px-4 text-sm font-semibold text-[var(--lc-on-primary)]"
        >
          Back to Radar
        </button>
      </div>
    );
  }

  const isBluetooth = peer.connectionType === ConnectionType.BLUETOOTH;
  const isVirtual = peer.connectionType === ConnectionType.VIRTUAL;
  const accentColor = isBluetooth
    ? 'var(--lc-bt-purple)'
    : isVirtual
      ? 'var(--lc-tertiary)'
      : 'var(--lc-wifi-blue)';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    onSendMessage(textInput.trim());
    setTextInput('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onSendFile(file);
    }
    e.target.value = '';
  };

  return (
    <div className="flex h-full flex-col bg-[var(--lc-background)]">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-3 border-b border-[var(--lc-border)] bg-[var(--lc-surface)] px-3 py-2.5 md:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onBackClick}
            data-testid="chat_back_button"
            aria-label="Back to Radar"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--lc-on-surface)] hover:bg-[var(--lc-surface-variant)]/60 focus-visible:outline-2 focus-visible:outline-[var(--lc-primary)]"
          >
            <ArrowLeft size={20} />
          </button>

          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            style={{
              backgroundColor: `color-mix(in srgb, ${accentColor} 16%, transparent)`,
            }}
          >
            {isBluetooth ? (
              <Bluetooth size={18} style={{ color: accentColor }} />
            ) : isVirtual ? (
              <MonitorSmartphone size={18} style={{ color: accentColor }} />
            ) : (
              <Wifi size={18} style={{ color: accentColor }} />
            )}
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-base font-bold text-[var(--lc-on-surface)]">
              {peer.name}
            </h1>
            <div className="flex items-center gap-1.5 text-xs text-[var(--lc-on-surface-variant)] font-mono-tabular">
              <span
                className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: peer.isOnline
                    ? 'var(--lc-connected-green)'
                    : 'var(--lc-on-surface-variant)',
                }}
              />
              <span className="truncate">
                {isBluetooth
                  ? `Bluetooth · ${peer.macAddress ?? 'Connected'}`
                  : `Wi-Fi LAN · ${peer.ipAddress ?? '127.0.0.1'}:${peer.port}`}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClearHistory}
          data-testid="clear_chat_button"
          aria-label="Clear Chat"
          title="Clear chat history"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--lc-disconnected-red)] hover:bg-[var(--lc-surface-variant)]/50 focus-visible:outline-2 focus-visible:outline-[var(--lc-primary)]"
        >
          <Trash2 size={19} />
        </button>
      </header>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto px-4 py-4 md:px-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-2.5">
          {messages.length === 0 ? (
            <div className="my-12 text-center text-sm text-[var(--lc-on-surface-variant)]">
              Start an encrypted local session with{' '}
              <span className="font-semibold text-[var(--lc-on-surface)]">
                {peer.name}
              </span>
              . Try sending &ldquo;hello&rdquo;, &ldquo;ping&rdquo;, or attach a file.
            </div>
          ) : (
            messages.map((msg) => <ChatBubble key={msg.id} msg={msg} />)
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Row */}
      <div className="border-t border-[var(--lc-border)] bg-[var(--lc-surface)] px-3 py-2.5 md:px-6">
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex max-w-3xl items-center gap-2"
        >
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Choose file to send"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            data-testid="attach_file_button"
            aria-label="Attach File"
            title="Attach file"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--lc-primary)] hover:bg-[var(--lc-primary-container)]/40 focus-visible:outline-2 focus-visible:outline-[var(--lc-primary)]"
          >
            <Paperclip size={20} />
          </button>

          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            data-testid="chat_input_field"
            placeholder="Type P2P message..."
            className="h-11 min-w-0 flex-1 rounded-full border border-[var(--lc-border)] bg-[var(--lc-background)] px-4 text-sm text-[var(--lc-on-surface)] focus:border-[var(--lc-primary)] focus:outline-none"
          />

          <button
            type="submit"
            data-testid="send_message_button"
            aria-label="Send message"
            disabled={!textInput.trim()}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--lc-primary)] text-[var(--lc-on-primary)] transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lc-primary)]"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

const ChatBubble: React.FC<{ msg: ChatMessage }> = ({ msg }) => {
  const isMe = msg.isFromMe;

  const renderStatusIcon = () => {
    switch (msg.status) {
      case MessageStatus.SENDING:
        return <Clock size={12} />;
      case MessageStatus.SENT:
        return <Check size={12} />;
      case MessageStatus.DELIVERED:
        return <CheckCheck size={12} />;
      case MessageStatus.FAILED:
        return <AlertCircle size={12} style={{ color: 'var(--lc-disconnected-red)' }} />;
    }
  };

  return (
    <div className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 sm:max-w-md ${
          isMe
            ? 'rounded-br-sm bg-[var(--lc-primary-container)] text-[var(--lc-on-primary-container)]'
            : 'rounded-bl-sm bg-[var(--lc-surface-variant)] text-[var(--lc-on-surface)]'
        }`}
      >
        {!isMe && (
          <div className="mb-0.5 text-xs font-bold text-[var(--lc-primary)]">
            {msg.senderName}
          </div>
        )}

        {msg.messageType === MessageType.FILE ? (
          <div className="flex items-center gap-2.5 py-0.5">
            <FileText size={24} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">
                {msg.fileName ?? 'File attachment'}
              </div>
              <div className="text-xs opacity-75 font-mono-tabular">
                {Math.max(1, Math.round(msg.fileSizeBytes / 1024))} KB
              </div>
            </div>
            {msg.fileDownloadUrl && (
              <a
                href={msg.fileDownloadUrl}
                download={msg.fileName ?? 'download'}
                aria-label={`Download ${msg.fileName ?? 'file'}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-black/10 hover:bg-black/15"
              >
                <Download size={16} />
              </a>
            )}
          </div>
        ) : (
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
            {msg.content}
          </p>
        )}

        <div className="mt-1 flex items-center justify-end gap-1 text-[11px] opacity-65 font-mono-tabular">
          <span>{formatTime(msg.timestamp)}</span>
          {isMe && renderStatusIcon()}
        </div>
      </div>
    </div>
  );
};
