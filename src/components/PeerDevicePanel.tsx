import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  Folder,
  Laptop,
  Link2,
  Share2,
} from 'lucide-react';
import { UI_COPY, t } from '../data/translations';
import {
  ItemKind,
  LanguageMode,
  PeerInfo,
  ReceivedItem,
  TransferJob,
  TransferLogEntry,
} from '../types/transfer';
import { formatDurationSaved } from '../utils/aiCommandParser';
import { PeerStats } from './PeerStats';

interface PeerDevicePanelProps {
  languageMode: LanguageMode;
  pairedPeer: PeerInfo | null;
  receivedItems: ReceivedItem[];
  transferLogs: TransferLogEntry[];
  activeJob: TransferJob | null;
  onInspectOriginal: (item: ReceivedItem) => void;
  onShareOriginal: (item: ReceivedItem) => void;
  onDownloadUnmodified: (item: ReceivedItem) => void;
}

export function PeerDevicePanel({
  languageMode,
  pairedPeer,
  receivedItems,
  transferLogs,
  activeJob,
  onInspectOriginal,
  onShareOriginal,
  onDownloadUnmodified,
}: PeerDevicePanelProps) {
  const [filter, setFilter] = useState<'all' | ItemKind>('all');
  const isMl = languageMode === 'ml';

  const filteredItems =
    filter === 'all'
      ? receivedItems
      : receivedItems.filter((item) => item.kind === filter);

  return (
    <section
      aria-labelledby="connected-peer-heading"
      className="bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden"
    >
      {/* Panel Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50/70">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-lg text-white flex items-center justify-center shrink-0 ${
              pairedPeer ? 'bg-emerald-700' : 'bg-slate-500'
            }`}
          >
            <Laptop className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2
              id="connected-peer-heading"
              className="text-base font-semibold text-slate-900 truncate"
            >
              {pairedPeer
                ? t(languageMode, UI_COPY.connectedPeer.titleConnected)
                : t(languageMode, UI_COPY.connectedPeer.titleDisconnected)}{' '}
              <span className="font-mono text-xs font-medium text-emerald-700 tabular-nums">
                ({t(languageMode, UI_COPY.connectedPeer.peerIdLabel)}:{' '}
                {pairedPeer
                  ? pairedPeer.deviceId
                  : t(languageMode, UI_COPY.connectedPeer.notConnectedLabel)})
              </span>
            </h2>
            <p className="text-xs text-slate-500 truncate">
              {pairedPeer
                ? t(languageMode, UI_COPY.connectedPeer.subtitleConnected)
                : t(languageMode, UI_COPY.connectedPeer.subtitleDisconnected)}
            </p>
          </div>
        </div>
        <span className="text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap shrink-0">
          {receivedItems.length} {t(languageMode, UI_COPY.connectedPeer.itemsLabel)}
        </span>
      </div>

      {/* Connected Peer Active Folder Summary */}
      {pairedPeer && (
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/40 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Folder className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-500">
                {t(languageMode, UI_COPY.connectedPeer.peerFolderLabel)}
              </p>
              <p className="font-semibold text-slate-900 truncate">
                {pairedPeer.folderName ??
                  t(languageMode, UI_COPY.connectedPeer.peerNoFolderLabel)}
              </p>
            </div>
          </div>
          {pairedPeer.folderName && (
            <span className="font-mono text-[11px] text-slate-600 tabular-nums whitespace-nowrap shrink-0">
              {pairedPeer.folderItemCount} {t(languageMode, UI_COPY.connectedPeer.itemsLabel)}
              {pairedPeer.folderTotalSize ? ` · ${pairedPeer.folderTotalSize}` : ''}
            </span>
          )}
        </div>
      )}

      {/* Peer Value Proposition Statistics */}
      <PeerStats
        languageMode={languageMode}
        logs={transferLogs}
        receivedItems={receivedItems}
      />

      {/* Filter Bar (Folders & Links only) */}
      <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
        <div
          role="group"
          aria-label={isMl ? 'ലഭിച്ചവ ഫിൽട്ടർ ചെയ്യുക' : 'Filter incoming items'}
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
        >
          {(['all', 'folder', 'link'] as const).map((tabId) => (
            <button
              key={tabId}
              type="button"
              onClick={() => setFilter(tabId)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === tabId
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t(languageMode, UI_COPY.connectedPeer.filters[tabId])}
            </button>
          ))}
        </div>
      </div>

      {/* Live In-Flight Incoming Notice */}
      {activeJob && (
        <div className="px-5 py-3 bg-blue-50 border-b border-blue-100 flex items-center justify-between gap-3 text-xs">
          <div className="min-w-0">
            <p className="font-semibold text-blue-900 truncate">
              {t(languageMode, UI_COPY.connectedPeer.incomingPrefix)}:{' '}
              {activeJob.intent.matchedItems
                .map((i) => (isMl ? i.mlName : i.name))
                .join(', ')}
            </p>
            <p className="text-blue-700 truncate">
              {t(languageMode, UI_COPY.connectedPeer.incomingSub)}
            </p>
          </div>
          <span className="font-mono font-semibold text-blue-700 tabular-nums shrink-0">
            {activeJob.progress}%
          </span>
        </div>
      )}

      {/* Received Folders & Links List */}
      <div className="flex-1 divide-y divide-slate-200">
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center space-y-1.5">
            <p className="text-sm font-medium text-slate-700">
              {t(languageMode, UI_COPY.connectedPeer.emptyTitle)}
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              {t(languageMode, UI_COPY.connectedPeer.emptySub)}
            </p>
          </div>
        ) : (
          filteredItems.map((item) => (
            <article
              key={item.id}
              className={`p-5 space-y-3 transition-colors ${
                item.isNew ? 'bg-emerald-50/40' : 'hover:bg-slate-50/70'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="mt-0.5 text-slate-500 shrink-0" aria-hidden="true">
                    {item.kind === 'folder' ? (
                      <Folder className="w-4 h-4 text-blue-600" />
                    ) : (
                      <Link2 className="w-4 h-4 text-emerald-700" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 truncate">
                      {isMl ? item.mlName : item.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5 tabular-nums">
                      <span>{item.sizeOrDomain}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.receivedAt}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-700 font-medium">
                        {t(languageMode, UI_COPY.connectedPeer.savedPrefix)}{' '}
                        {formatDurationSaved(item.timeSavedSeconds)}
                      </span>
                      {item.fromDeviceId && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[11px] text-slate-500">
                            {item.fromDeviceId}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {item.isNew && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(languageMode, UI_COPY.connectedPeer.justArrived)}</span>
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-600 leading-relaxed pl-7">
                {isMl && item.mlSummary ? item.mlSummary : item.summary}
              </p>

              {/* Direct Actions for Final Original Item */}
              <div className="pl-7 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onInspectOriginal(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-md transition-colors whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t(languageMode, UI_COPY.connectedPeer.inspectOriginalBtn)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onDownloadUnmodified(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-md transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t(languageMode, UI_COPY.connectedPeer.downloadBtn)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onShareOriginal(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors whitespace-nowrap"
                >
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t(languageMode, UI_COPY.connectedPeer.shareBtn)}</span>
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
