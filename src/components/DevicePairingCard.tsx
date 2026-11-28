import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Folder,
  FolderOpen,
  Link2,
  RefreshCw,
  ShieldAlert,
  Unlink,
} from 'lucide-react';
import { UI_COPY, t } from '../data/translations';
import { LanguageMode, LocalDeviceState } from '../types/transfer';
import { DirectoryErrorBanner } from './DirectoryErrorBanner';

interface DevicePairingCardProps {
  languageMode: LanguageMode;
  localDevice: LocalDeviceState;
  pairError: string | null;
  onCopyCode: () => void;
  onRegenerateCode: () => void;
  onConnectPairCode: (peerId: string) => void;
  onDisconnectPair: () => void;
  onChooseLocalFolder: () => void;
  onReconnectSavedFolder: () => void;
  onToggleAutoSync: () => void;
  onSyncFolderNow: () => void;
  onCopiedAppUrl: () => void;
}

export function DevicePairingCard({
  languageMode,
  localDevice,
  pairError,
  onCopyCode,
  onRegenerateCode,
  onConnectPairCode,
  onDisconnectPair,
  onChooseLocalFolder,
  onReconnectSavedFolder,
  onToggleAutoSync,
  onSyncFolderNow,
  onCopiedAppUrl,
}: DevicePairingCardProps) {
  const [peerInput, setPeerInput] = useState('');
  const [copied, setCopied] = useState(false);

  const isConnected = localDevice.connectionStatus === 'connected' && Boolean(localDevice.pairedPeer);
  const hasRealFolder = Boolean(localDevice.folderName);
  const appUrl = typeof window !== 'undefined' ? window.location.href : '#';

  const handleCopy = () => {
    onCopyCode();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handlePairSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!peerInput.trim()) return;
    onConnectPairCode(peerInput.trim().toUpperCase());
  };

  return (
    <div className="p-5 border-b border-slate-200 bg-slate-50/40 space-y-4">
      {/* Header Row: Pairing Title + Live Connection Status */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-800">
          {t(languageMode, UI_COPY.pairing.sectionTitle)}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
            isConnected ? 'text-emerald-700' : 'text-slate-500'
          }`}
        >
          {isConnected ? (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Link2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>
            {isConnected
              ? t(languageMode, UI_COPY.pairing.connectedStatus)
              : t(languageMode, UI_COPY.pairing.disconnectedStatus)}
          </span>
        </span>
      </div>

      {/* 1. This Device Unique ID + Copy + Regenerate */}
      <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500">
            {t(languageMode, UI_COPY.pairing.deviceCodeLabel)}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              {copied ? (
                <Check className="w-3 h-3 text-emerald-700" aria-hidden="true" />
              ) : (
                <Copy className="w-3 h-3" aria-hidden="true" />
              )}
              <span>
                {copied
                  ? t(languageMode, UI_COPY.pairing.copiedCode)
                  : t(languageMode, UI_COPY.pairing.copyCode)}
              </span>
            </button>
            <span className="text-slate-300" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={onRegenerateCode}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              <span>{t(languageMode, UI_COPY.pairing.regenerateCode)}</span>
            </button>
          </div>
        </div>
        <p className="font-mono text-sm font-semibold tracking-wide text-slate-900 tabular-nums select-all">
          {localDevice.deviceId}
        </p>
      </div>

      {/* 2. Connected Peer Status or Peer ID Input */}
      {isConnected && localDevice.pairedPeer ? (
        <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-lg flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-emerald-800">
              {t(languageMode, UI_COPY.pairing.pairedPeerLabel)} ({t(languageMode, UI_COPY.pairing.peerIdPrefix)}: {localDevice.pairedPeer.deviceId})
            </p>
            <p className="font-mono text-xs font-semibold text-emerald-950 truncate tabular-nums mt-0.5">
              {localDevice.pairedPeer.folderName
                ? `${localDevice.pairedPeer.folderName} · ${localDevice.pairedPeer.folderItemCount} ${t(languageMode, UI_COPY.pairing.itemsCountLabel)}`
                : t(languageMode, UI_COPY.connectedPeer.peerNoFolderLabel)}
            </p>
          </div>
          <button
            type="button"
            onClick={onDisconnectPair}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Unlink className="w-3 h-3" aria-hidden="true" />
            <span>{t(languageMode, UI_COPY.pairing.disconnectBtn)}</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handlePairSubmit} className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="peer-device-id-input"
              className="text-[11px] font-semibold text-slate-700"
            >
              {t(languageMode, UI_COPY.pairing.pairInputLabel)}
            </label>
            <a
              href={appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-800 hover:underline whitespace-nowrap"
            >
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
              <span>{t(languageMode, UI_COPY.pairing.openFullTabBtn)}</span>
            </a>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="peer-device-id-input"
              type="text"
              value={peerInput}
              onChange={(e) => setPeerInput(e.target.value)}
              placeholder={t(languageMode, UI_COPY.pairing.pairInputPlaceholder)}
              className="flex-1 min-w-0 px-3 py-1.5 text-xs font-mono uppercase text-slate-900 placeholder:normal-case placeholder:text-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
            />
            <button
              type="submit"
              className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {t(languageMode, UI_COPY.pairing.connectPairBtn)}
            </button>
          </div>

          <p className="text-[11px] text-slate-500">
            {t(languageMode, UI_COPY.pairing.openPeerTabHint)}
          </p>

          {pairError && (
            <p role="alert" className="text-xs text-red-700 font-medium">
              {pairError}
            </p>
          )}
        </form>
      )}

      {/* 3. Real Local Folder Selection (showDirectoryPicker only — zero fake entries) */}
      <div className="space-y-2.5 pt-2 border-t border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-800">
            {t(languageMode, UI_COPY.pairing.folderSelectionLabel)}
          </span>
          <button
            type="button"
            onClick={onChooseLocalFolder}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <FolderOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t(languageMode, UI_COPY.pairing.chooseLocalFolderBtn)}</span>
          </button>
        </div>

        {localDevice.needsPermissionReconnect && localDevice.folderName && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldAlert className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
              <span className="text-blue-950 truncate">
                {t(languageMode, UI_COPY.pairing.reconnectPromptHint)} <strong>{localDevice.folderName}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={onReconnectSavedFolder}
              className="px-2.5 py-1 text-[11px] font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {t(languageMode, UI_COPY.pairing.reconnectFolderBtn)}
            </button>
          </div>
        )}

        {hasRealFolder ? (
          <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Folder className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold text-slate-900 truncate">
                  {localDevice.folderName}
                </span>
              </div>
              <span className="text-[11px] font-medium text-emerald-700 whitespace-nowrap shrink-0">
                {t(languageMode, UI_COPY.pairing.localHandleBadge)}
              </span>
            </div>
            <p className="text-[11px] font-mono text-slate-500 tabular-nums">
              {localDevice.folderItemCount} {t(languageMode, UI_COPY.pairing.itemsCountLabel)}
              {localDevice.folderTotalSize ? ` · ${localDevice.folderTotalSize}` : ''}
              {localDevice.folderIntegrityHash ? ` · ${localDevice.folderIntegrityHash}` : ''}
            </p>
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            {t(languageMode, UI_COPY.pairing.noFolderSelected)}
          </p>
        )}

        {localDevice.folderError && (
          <DirectoryErrorBanner
            languageMode={languageMode}
            errorReason={localDevice.folderError}
            onCopiedUrl={onCopiedAppUrl}
          />
        )}
      </div>

      {/* 4. Folder Auto-Sync Controls */}
      <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
        <button
          type="button"
          onClick={onToggleAutoSync}
          aria-pressed={localDevice.autoSyncEnabled}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800"
        >
          <span
            className={`w-7 h-4 rounded-full p-0.5 transition-colors inline-flex items-center ${
              localDevice.autoSyncEnabled && isConnected && hasRealFolder
                ? 'bg-emerald-600 justify-end'
                : 'bg-slate-300 justify-start'
            }`}
          >
            <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
          </span>
          <span>
            {t(languageMode, UI_COPY.pairing.autoSyncLabel)}:{' '}
            <span
              className={
                localDevice.autoSyncEnabled && isConnected && hasRealFolder
                  ? 'text-emerald-700'
                  : 'text-slate-500'
              }
            >
              {localDevice.autoSyncEnabled && isConnected && hasRealFolder
                ? t(languageMode, UI_COPY.pairing.autoSyncActive)
                : t(languageMode, UI_COPY.pairing.autoSyncWaiting)}
            </span>
          </span>
        </button>

        <div className="flex items-center gap-3">
          <span className="text-[11px] text-slate-500 tabular-nums">
            {t(languageMode, UI_COPY.pairing.lastSyncedLabel)}:{' '}
            {localDevice.lastSyncedAt ?? t(languageMode, UI_COPY.pairing.neverSynced)}
          </span>
          {isConnected && hasRealFolder && !localDevice.needsPermissionReconnect && (
            <button
              type="button"
              onClick={onSyncFolderNow}
              className="px-2.5 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors whitespace-nowrap"
            >
              {t(languageMode, UI_COPY.pairing.syncNowBtn)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
