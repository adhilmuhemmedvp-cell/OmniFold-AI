import { CheckCircle2, Clock, Layers } from 'lucide-react';
import { UI_COPY, t } from '../data/translations';
import { LanguageMode, TransferLogEntry } from '../types/transfer';
import { formatDurationSaved } from '../utils/aiCommandParser';

interface TransferLogSectionProps {
  languageMode: LanguageMode;
  logs: TransferLogEntry[];
}

export function TransferLogSection({ languageMode, logs }: TransferLogSectionProps) {
  const isMl = languageMode === 'ml';

  const totalTimeSaved = logs.reduce((acc, log) => acc + log.timeSavedSeconds, 0);
  const avgDurationMs =
    logs.length > 0
      ? Math.round(logs.reduce((acc, log) => acc + log.durationMs, 0) / logs.length)
      : 0;

  return (
    <section
      id="transfer-log"
      aria-labelledby="transfer-log-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="px-6 py-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2
            id="transfer-log-heading"
            className="text-lg font-semibold text-slate-900"
          >
            {t(languageMode, UI_COPY.logSection.title)}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {t(languageMode, UI_COPY.logSection.subtitle)}
          </p>
        </div>

        {/* Summary Metrics Strip */}
        <div className="flex flex-wrap items-center gap-6 text-sm tabular-nums">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" aria-hidden="true" />
            <div>
              <span className="text-xs text-slate-500 block">
                {t(languageMode, UI_COPY.logSection.completedTransfers)}
              </span>
              <span className="font-semibold text-slate-900">{logs.length}</span>
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />

          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            <div>
              <span className="text-xs text-slate-500 block">
                {t(languageMode, UI_COPY.logSection.totalTimeSaved)}
              </span>
              <span className="font-semibold text-emerald-700">
                {formatDurationSaved(totalTimeSaved)}
              </span>
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />

          <div>
            <span className="text-xs text-slate-500 block">
              {t(languageMode, UI_COPY.logSection.avgHandoff)}
            </span>
            <span className="font-mono font-semibold text-slate-900">
              {(avgDurationMs / 1000).toFixed(2)}s
            </span>
          </div>
        </div>
      </div>

      {/* High-Density Data Table */}
      {logs.length === 0 ? (
        <div className="px-6 py-8 text-center text-sm text-slate-500">
          {t(languageMode, UI_COPY.logSection.emptyLog)}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6 whitespace-nowrap">
                  {t(languageMode, UI_COPY.logSection.colTime)}
                </th>
                <th className="py-3 px-4 whitespace-nowrap">
                  {t(languageMode, UI_COPY.logSection.colItems)}
                </th>
                <th className="py-3 px-4 whitespace-nowrap">
                  {t(languageMode, UI_COPY.logSection.colRoute)}
                </th>
                <th className="py-3 px-4 whitespace-nowrap">
                  {t(languageMode, UI_COPY.logSection.colPriority)}
                </th>
                <th className="py-3 px-4 whitespace-nowrap text-right">
                  {t(languageMode, UI_COPY.logSection.colTimeSaved)}
                </th>
                <th className="py-3 px-6 whitespace-nowrap text-right">
                  {t(languageMode, UI_COPY.logSection.colOperation)}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {logs.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-6 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {entry.timestamp}
                  </td>
                  <td className="py-3 px-4 min-w-[240px]">
                    <p className="font-medium text-slate-900 truncate max-w-md">
                      {(isMl && entry.mlItemNames ? entry.mlItemNames : entry.itemNames).join(' + ')}
                    </p>
                    <p className="text-xs text-slate-500 truncate max-w-md">
                      {entry.commandUsed}
                    </p>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                    {entry.sourceDeviceId} → {entry.targetDeviceId}
                  </td>
                  <td className="py-3 px-4 text-xs whitespace-nowrap">
                    <span
                      className={`font-medium ${
                        entry.priority === 'high'
                          ? 'text-amber-700'
                          : 'text-slate-700'
                      }`}
                    >
                      {t(languageMode, UI_COPY.relay.priorities[entry.priority])}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-emerald-700 text-right tabular-nums whitespace-nowrap">
                    +{formatDurationSaved(entry.timeSavedSeconds)}
                  </td>
                  <td className="py-3 px-6 text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t(languageMode, UI_COPY.logSection.smoothOp)}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
