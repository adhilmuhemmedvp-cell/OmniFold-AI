import { CheckCircle2, Clock, FolderSync, Link2, RefreshCw } from 'lucide-react';
import { UI_COPY, t } from '../data/translations';
import { LanguageMode, LocalDeviceState, SyncActivityEntry } from '../types/transfer';

interface SyncActivitySectionProps {
  languageMode: LanguageMode;
  localDevice: LocalDeviceState;
  syncEntries: SyncActivityEntry[];
}

export function SyncActivitySection({
  languageMode,
  localDevice,
  syncEntries,
}: SyncActivitySectionProps) {
  const isConnected =
    localDevice.connectionStatus === 'connected' && Boolean(localDevice.pairedPeer);
  const latestSyncTime =
    syncEntries[0]?.timestamp ??
    localDevice.lastSyncedAt ??
    t(languageMode, UI_COPY.pairing.neverSynced);

  const noneLabel = t(languageMode, UI_COPY.syncActivity.noneSelected);
  const folderPairDisplay = `${localDevice.folderName ?? noneLabel} ⇄ ${localDevice.pairedPeer?.folderName ?? noneLabel}`;

  return (
    <section
      id="sync-activity"
      aria-labelledby="sync-activity-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="px-6 py-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2
            id="sync-activity-heading"
            className="text-lg font-semibold text-slate-900"
          >
            {t(languageMode, UI_COPY.syncActivity.title)}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {t(languageMode, UI_COPY.syncActivity.subtitle)}
          </p>
        </div>

        {/* Summary Status Strip */}
        <div className="flex flex-wrap items-center gap-6 text-xs tabular-nums">
          <div className="flex items-center gap-2">
            <Link2
              className={`w-4 h-4 ${isConnected ? 'text-emerald-700' : 'text-slate-400'}`}
              aria-hidden="true"
            />
            <div>
              <span className="text-slate-500 block">
                {t(languageMode, UI_COPY.syncActivity.pairingStatusLabel)}
              </span>
              <span
                className={`font-semibold ${
                  isConnected ? 'text-emerald-700' : 'text-slate-700'
                }`}
              >
                {isConnected && localDevice.pairedPeer
                  ? `${t(languageMode, UI_COPY.pairing.connectedStatus)} (${localDevice.pairedPeer.deviceId})`
                  : t(languageMode, UI_COPY.pairing.disconnectedStatus)}
              </span>
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />

          <div className="flex items-center gap-2">
            <FolderSync className="w-4 h-4 text-blue-600" aria-hidden="true" />
            <div>
              <span className="text-slate-500 block">
                {t(languageMode, UI_COPY.syncActivity.selectedFoldersLabel)}
              </span>
              <span className="font-mono font-medium text-slate-900">
                {folderPairDisplay}
              </span>
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />

          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <div>
              <span className="text-slate-500 block">
                {t(languageMode, UI_COPY.syncActivity.lastSyncedLabel)}
              </span>
              <span className="font-mono font-semibold text-slate-900">
                {latestSyncTime}
              </span>
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 hidden sm:block" aria-hidden="true" />

          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-blue-600" aria-hidden="true" />
            <div>
              <span className="text-slate-500 block">
                {t(languageMode, UI_COPY.syncActivity.autoSyncedCountLabel)}
              </span>
              <span className="font-mono font-semibold text-slate-900">
                {syncEntries.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {syncEntries.length === 0 ? (
        <div className="px-6 py-8 text-center text-sm text-slate-500">
          {t(languageMode, UI_COPY.syncActivity.emptyLog)}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6 whitespace-nowrap">
                  {t(languageMode, UI_COPY.syncActivity.colTime)}
                </th>
                <th className="py-3 px-4 whitespace-nowrap">
                  {t(languageMode, UI_COPY.syncActivity.colFolder)}
                </th>
                <th className="py-3 px-4 whitespace-nowrap">
                  {t(languageMode, UI_COPY.syncActivity.colAction)}
                </th>
                <th className="py-3 px-4 whitespace-nowrap">
                  {t(languageMode, UI_COPY.syncActivity.colRoute)}
                </th>
                <th className="py-3 px-6 whitespace-nowrap text-right">
                  {t(languageMode, UI_COPY.syncActivity.colStatus)}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {syncEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-6 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {entry.timestamp}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900">{entry.folderName}</p>
                    <p className="text-xs font-mono text-slate-500 tabular-nums">
                      {entry.itemCount} {t(languageMode, UI_COPY.pairing.itemsCountLabel)} ·{' '}
                      {entry.totalSizeLabel} · {entry.integrityHash}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                    {entry.action === 'updated'
                      ? t(languageMode, UI_COPY.syncActivity.actionUpdated)
                      : t(languageMode, UI_COPY.syncActivity.actionSynced)}
                  </td>
                  <td className="py-3 px-4 text-xs font-mono text-slate-600 whitespace-nowrap">
                    {entry.fromDeviceId} → {entry.toDeviceId}
                  </td>
                  <td className="py-3 px-6 text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t(languageMode, UI_COPY.syncActivity.statusAutoSynced)}</span>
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
