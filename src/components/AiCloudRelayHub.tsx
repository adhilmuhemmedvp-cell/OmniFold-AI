import { ArrowRight, CheckCircle2, Cloud, Cpu, Play, ShieldCheck } from 'lucide-react';
import { UI_COPY, t } from '../data/translations';
import { LanguageMode, ParsedIntent, RelayStage, TransferJob } from '../types/transfer';
import { formatDurationSaved } from '../utils/aiCommandParser';

interface AiCloudRelayHubProps {
  languageMode: LanguageMode;
  localDeviceId: string;
  peerDeviceId: string | null;
  activeJob: TransferJob | null;
  queuedCount: number;
  lastIntent: ParsedIntent | null;
  onRouteFinalOriginalItems: () => void;
}

const STAGES: { key: RelayStage; en: string; ml: string }[] = [
  { key: 'parsing', en: 'Interpreting intent', ml: 'നിർദ്ദേശം വിശകലനം ചെയ്യുന്നു' },
  { key: 'packaging', en: 'Indexing original items', ml: 'യഥാർത്ഥ ഇനങ്ങൾ തയ്യാറാക്കുന്നു' },
  { key: 'relaying', en: 'Encrypted AI Cloud relay', ml: 'സുരക്ഷിത ക്ലൗഡ് കൈമാറ്റം' },
  { key: 'delivering', en: 'Delivering unaltered to Connected Peer', ml: 'മാറ്റമില്ലാതെ പെയറിലേക്ക് എത്തിക്കുന്നു' },
];

export function AiCloudRelayHub({
  languageMode,
  localDeviceId,
  peerDeviceId,
  activeJob,
  queuedCount,
  lastIntent,
  onRouteFinalOriginalItems,
}: AiCloudRelayHubProps) {
  const isMl = languageMode === 'ml';

  const displayedIntent = activeJob?.intent ?? lastIntent;
  const hasValidIntent = Boolean(displayedIntent && displayedIntent.matchedItems.length > 0);
  const currentStage = activeJob?.stage ?? (hasValidIntent ? 'completed' : 'idle');
  const progress = activeJob?.progress ?? (hasValidIntent ? 100 : 0);

  const stageIndex = STAGES.findIndex((s) => s.key === currentStage);

  const shortLocalId = localDeviceId.replace(/^DEV-/, '').slice(0, 9);
  const shortPeerId = peerDeviceId
    ? peerDeviceId.replace(/^DEV-/, '').slice(0, 9)
    : t(languageMode, UI_COPY.relay.peerShortUnpaired);

  return (
    <section
      id="cloud-relay"
      aria-labelledby="cloud-relay-heading"
      className="bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden"
    >
      {/* Hub Header */}
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
            <Cloud className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2
              id="cloud-relay-heading"
              className="text-base font-semibold text-slate-900 truncate"
            >
              {t(languageMode, UI_COPY.relay.title)}
            </h2>
            <p className="text-xs text-slate-500 truncate">
              {t(languageMode, UI_COPY.relay.subtitle)}
            </p>
          </div>
        </div>
      </div>

      {/* Live Relay Pipeline & Progress */}
      <div className="p-5 border-b border-slate-200 space-y-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-800">
            {activeJob
              ? t(languageMode, UI_COPY.relay.liveRouting)
              : currentStage === 'completed'
                ? t(languageMode, UI_COPY.relay.lastDelivered)
                : t(languageMode, UI_COPY.relay.relayReady)}
          </span>
          <span className="font-mono font-medium text-slate-700 tabular-nums">
            {progress}%
          </span>
        </div>

        {/* Dynamic Route Diagram: <own-id> -> AI Cloud -> <peer-id> */}
        <div className="py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-2 text-xs font-medium text-slate-700">
          <span
            className="font-mono text-[11px] text-slate-900 whitespace-nowrap truncate max-w-[90px]"
            title={localDeviceId}
          >
            {shortLocalId}
          </span>
          <ArrowRight
            className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
              activeJob ? 'text-blue-600 translate-x-0.5' : 'text-slate-400'
            }`}
            aria-hidden="true"
          />
          <span
            className={`whitespace-nowrap font-semibold shrink-0 ${
              activeJob ? 'text-blue-700' : 'text-slate-800'
            }`}
          >
            {t(languageMode, UI_COPY.relay.aiCloudShort)}
          </span>
          <ArrowRight
            className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
              activeJob ? 'text-blue-600 translate-x-0.5' : 'text-slate-400'
            }`}
            aria-hidden="true"
          />
          <span
            className={`font-mono text-[11px] whitespace-nowrap truncate max-w-[90px] ${
              peerDeviceId ? 'text-emerald-700 font-semibold' : 'text-slate-400'
            }`}
            title={peerDeviceId ?? undefined}
          >
            {shortPeerId}
          </span>
        </div>

        {/* Progress Bar */}
        <div
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t(languageMode, UI_COPY.relay.liveRouting)}
          className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"
        >
          <div
            className={`h-full transition-all duration-300 ease-out rounded-full ${
              currentStage === 'completed' ? 'bg-emerald-600' : 'bg-blue-600'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* 4-Stage Pipeline */}
        <ol className="space-y-2 pt-1">
          {STAGES.map((stage, idx) => {
            const isDone =
              currentStage === 'completed' || (stageIndex > idx && activeJob !== null);
            const isActive = activeJob !== null && stageIndex === idx;

            return (
              <li
                key={stage.key}
                className={`flex items-center justify-between gap-2 text-xs ${
                  isActive
                    ? 'text-blue-700 font-semibold'
                    : isDone
                      ? 'text-slate-800 font-medium'
                      : 'text-slate-400'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  {isDone ? (
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <span
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[10px] font-mono shrink-0 ${
                        isActive
                          ? 'border-blue-600 text-blue-700'
                          : 'border-slate-300 text-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </span>
                  )}
                  <span className="truncate">{isMl ? stage.ml : stage.en}</span>
                </span>
                <span className="text-[11px] font-mono whitespace-nowrap shrink-0">
                  {isDone
                    ? t(languageMode, UI_COPY.relay.stageDone)
                    : isActive
                      ? t(languageMode, UI_COPY.relay.stageActive)
                      : t(languageMode, UI_COPY.relay.stageWait)}
                </span>
              </li>
            );
          })}
        </ol>

        {queuedCount > 0 && (
          <p className="text-xs text-blue-700 font-medium tabular-nums">
            {queuedCount} {t(languageMode, UI_COPY.relay.queuedStatus)}
          </p>
        )}
      </div>

      {/* AI Assistant Interpretation Breakdown */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        {hasValidIntent && displayedIntent ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 min-w-0">
              <Cpu className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
              <h3 className="text-xs font-semibold text-slate-800 truncate">
                {t(languageMode, UI_COPY.relay.understoodHeading)}
              </h3>
            </div>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-slate-50/50 text-xs">
              <div className="p-3 space-y-1">
                <span className="text-slate-500 block">
                  {t(languageMode, UI_COPY.relay.itemDetected)}
                </span>
                <ul className="space-y-1">
                  {displayedIntent.matchedItems.map((item) => (
                    <li
                      key={item.id}
                      className="font-semibold text-slate-900 flex items-center justify-between gap-2"
                    >
                      <span className="truncate">
                        {isMl ? item.mlName : item.name}
                      </span>
                      <span className="text-[11px] font-normal text-slate-500 shrink-0">
                        {t(languageMode, UI_COPY.relay.kinds[item.kind])}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3 flex items-center justify-between gap-2">
                <span className="text-slate-500 shrink-0">
                  {t(languageMode, UI_COPY.relay.targetDevice)}
                </span>
                <span className="font-semibold text-slate-900 text-right truncate">
                  {isMl ? displayedIntent.targetDeviceLabelMl : displayedIntent.targetDeviceLabel}
                </span>
              </div>

              <div className="p-3 flex items-center justify-between gap-2">
                <span className="text-slate-500">
                  {t(languageMode, UI_COPY.relay.priority)}
                </span>
                <span
                  className={`font-semibold ${
                    displayedIntent.priority === 'high'
                      ? 'text-amber-700'
                      : 'text-slate-800'
                  }`}
                >
                  {t(languageMode, UI_COPY.relay.priorities[displayedIntent.priority])}
                </span>
              </div>

              <div className="p-3 flex items-center justify-between gap-2">
                <span className="text-slate-500">
                  {t(languageMode, UI_COPY.relay.routingMode)}
                </span>
                <span className="font-medium text-emerald-700 text-right">
                  {isMl ? displayedIntent.routingModeMl : displayedIntent.routingMode}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" aria-hidden="true" />
              <p>
                {isMl ? displayedIntent.explanationMl : displayedIntent.explanation}
                {' · '}
                <span className="font-medium text-slate-800 tabular-nums">
                  {t(languageMode, UI_COPY.relay.estSaved)}:{' '}
                  {formatDurationSaved(displayedIntent.estimatedTimeSavedSeconds)}
                </span>
              </p>
            </div>
          </div>
        ) : (
          <div className="py-4 text-center space-y-2">
            <p className="text-xs text-slate-500 leading-relaxed">
              {t(languageMode, UI_COPY.relay.idleHint)}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onRouteFinalOriginalItems}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap"
        >
          <Play className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t(languageMode, UI_COPY.relay.routeOriginalBtn)}</span>
        </button>
      </div>
    </section>
  );
}
