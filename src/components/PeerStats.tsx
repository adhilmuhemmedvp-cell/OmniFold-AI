import { ArrowUpRight, Clock, Gauge, History } from 'lucide-react';
import { UI_COPY, t } from '../data/translations';
import { LanguageMode, ReceivedItem, TransferLogEntry } from '../types/transfer';
import { formatDurationSaved } from '../utils/aiCommandParser';

interface PeerStatsProps {
  languageMode: LanguageMode;
  logs: TransferLogEntry[];
  receivedItems: ReceivedItem[];
}

export function PeerStats({
  languageMode,
  logs,
  receivedItems,
}: PeerStatsProps) {
  const totalTimeSavedSeconds = logs.reduce(
    (sum, entry) => sum + entry.timeSavedSeconds,
    0
  );

  const linkCount = receivedItems.filter((item) => item.kind === 'link').length;
  const folderCount = receivedItems.filter((item) => item.kind === 'folder').length;
  const optimizationPercent = Math.min(
    78,
    38 + linkCount * 7 + folderCount * 4
  );

  return (
    <div
      aria-label={t(languageMode, UI_COPY.connectedPeer.titleConnected)}
      className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200 bg-slate-50/50"
    >
      {/* Total Time Saved */}
      <div className="px-4 py-3.5 space-y-1">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
          <Clock className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {t(languageMode, UI_COPY.connectedPeer.stats.totalTimeSaved)}
          </span>
        </div>
        <p className="text-base font-bold font-mono text-emerald-700 tabular-nums">
          {formatDurationSaved(totalTimeSavedSeconds)}
        </p>
      </div>

      {/* Transfer History Log */}
      <div className="px-4 py-3.5 space-y-1">
        <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-slate-500">
          <span className="inline-flex items-center gap-1.5 truncate">
            <History className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {t(languageMode, UI_COPY.connectedPeer.stats.transferHistoryLog)}
            </span>
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-base font-bold font-mono text-slate-900 tabular-nums">
            {logs.length}{' '}
            <span className="text-xs font-sans font-normal text-slate-500">
              {t(languageMode, UI_COPY.connectedPeer.stats.entriesLabel)}
            </span>
          </p>
          <a
            href="#transfer-log"
            className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
          >
            <span>{t(languageMode, UI_COPY.connectedPeer.stats.viewFullLog)}</span>
            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Bandwidth Optimization */}
      <div className="px-4 py-3.5 space-y-1">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
          <Gauge className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {t(languageMode, UI_COPY.connectedPeer.stats.bandwidthOptimization)}
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <p className="text-base font-bold font-mono text-slate-900 tabular-nums">
            {optimizationPercent}%
          </p>
          <span className="text-[11px] text-slate-500 truncate">
            {t(languageMode, UI_COPY.connectedPeer.stats.deltaNote)}
          </span>
        </div>
      </div>
    </div>
  );
}
