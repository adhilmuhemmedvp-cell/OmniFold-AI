import {
  ArrowRight,
  Check,
  Folder,
  FolderOpen,
  Laptop,
  Link2,
  Send,
  Sparkles,
} from 'lucide-react';
import { COMMAND_PRESETS, QUICK_LINK_PRESETS } from '../data/mockWorkspace';
import { UI_COPY, t } from '../data/translations';
import {
  DirectoryPickerErrorReason,
  LanguageMode,
  SourceItem,
} from '../types/transfer';
import { DirectoryErrorBanner } from './DirectoryErrorBanner';

interface LocalDevicePanelProps {
  languageMode: LanguageMode;
  deviceId: string;
  sourceItems: SourceItem[];
  selectedIds: string[];
  commandText: string;
  customLink: string;
  folderPickError: DirectoryPickerErrorReason | null;
  onToggleSelect: (id: string) => void;
  onCommandChange: (val: string) => void;
  onCustomLinkChange: (val: string) => void;
  onSelectRealFolder: () => void;
  onInterpretAndRoute: (overrideCommand?: string) => void;
  onSendSelectedDirectly: () => void;
  onCopiedAppUrl: () => void;
  pairingSlot?: React.ReactNode;
}

export function LocalDevicePanel({
  languageMode,
  deviceId,
  sourceItems,
  selectedIds,
  commandText,
  customLink,
  folderPickError,
  onToggleSelect,
  onCommandChange,
  onCustomLinkChange,
  onSelectRealFolder,
  onInterpretAndRoute,
  onSendSelectedDirectly,
  onCopiedAppUrl,
  pairingSlot,
}: LocalDevicePanelProps) {
  const isMl = languageMode === 'ml';

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onInterpretAndRoute();
  };

  const canSendDirect = selectedIds.length > 0 || customLink.trim().length > 0;

  return (
    <section
      aria-labelledby="local-device-heading"
      className="bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden"
    >
      {/* Panel Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50/70">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
            <Laptop className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2
              id="local-device-heading"
              className="text-base font-semibold text-slate-900 truncate"
            >
              {t(languageMode, UI_COPY.localDevice.title)}{' '}
              <span className="font-mono text-xs font-medium text-blue-700 tabular-nums">
                ({t(languageMode, UI_COPY.localDevice.yourIdLabel)}: {deviceId})
              </span>
            </h2>
            <p className="text-xs text-slate-500 truncate">
              {t(languageMode, UI_COPY.localDevice.subtitle)}
            </p>
          </div>
        </div>
        <span className="text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap shrink-0">
          {selectedIds.length} {t(languageMode, UI_COPY.localDevice.selectedCount)}
        </span>
      </div>

      {pairingSlot}

      {/* Natural Language Command Box */}
      <form onSubmit={handleFormSubmit} className="p-5 border-b border-slate-200 space-y-3">
        <label
          htmlFor="ai-command-input"
          className="block text-xs font-semibold text-slate-800"
        >
          {t(languageMode, UI_COPY.localDevice.commandLabel)}
        </label>

        <textarea
          id="ai-command-input"
          rows={2}
          value={commandText}
          onChange={(e) => onCommandChange(e.target.value)}
          placeholder={t(languageMode, UI_COPY.localDevice.commandPlaceholder)}
          className="w-full px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-lg resize-none focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t(languageMode, UI_COPY.localDevice.interpretBtn)}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          {commandText.trim().length > 0 && (
            <button
              type="button"
              onClick={() => onCommandChange('')}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors whitespace-nowrap"
            >
              {t(languageMode, UI_COPY.localDevice.clearText)}
            </button>
          )}
        </div>

        {/* Quick Command Presets */}
        <div className="pt-1 space-y-1.5">
          <p className="text-[11px] font-medium text-slate-500">
            {t(languageMode, UI_COPY.localDevice.quickPrompts)}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {COMMAND_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onCommandChange(preset.command);
                  onInterpretAndRoute(preset.command);
                }}
                className="px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded-md transition-colors max-w-full truncate"
                title={preset.command}
              >
                {isMl ? preset.mlLabel : preset.label}
              </button>
            ))}
          </div>
        </div>
      </form>

      {/* Real Selected Folders Only */}
      <div className="flex-1 flex flex-col">
        <div className="px-5 py-3 bg-slate-50/50 border-b border-slate-200 flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-slate-700 truncate">
            {t(languageMode, UI_COPY.localDevice.foldersHeading)}
          </h3>
          <button
            type="button"
            onClick={onSelectRealFolder}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <FolderOpen className="w-3 h-3" aria-hidden="true" />
            <span>{t(languageMode, UI_COPY.localDevice.selectRealFolderBtn)}</span>
          </button>
        </div>

        {folderPickError && (
          <div className="mx-5 mt-3">
            <DirectoryErrorBanner
              languageMode={languageMode}
              errorReason={folderPickError}
              onCopiedUrl={onCopiedAppUrl}
            />
          </div>
        )}

        {sourceItems.length === 0 ? (
          <div className="px-5 py-6 text-center text-xs text-slate-500 leading-relaxed">
            {t(languageMode, UI_COPY.localDevice.emptyFoldersMessage)}
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {sourceItems.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`px-5 py-3 flex items-center justify-between gap-3 transition-colors ${
                    isSelected ? 'bg-blue-50/55' : 'hover:bg-slate-50/80'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleSelect(item.id)}
                    aria-pressed={isSelected}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-blue-600 rounded"
                  >
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'bg-white border-slate-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3" aria-hidden="true" />}
                    </span>

                    <span className="text-slate-500 shrink-0" aria-hidden="true">
                      {item.kind === 'folder' ? (
                        <Folder className="w-4 h-4 text-blue-600" />
                      ) : (
                        <Link2 className="w-4 h-4 text-slate-600" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {isMl ? item.mlName : item.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate tabular-nums">
                        {item.sizeOrDomain}
                      </p>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Custom Shared Link / Network Folder Path + Direct Send */}
      <div className="p-5 bg-slate-50/70 border-t border-slate-200 space-y-3">
        <div className="space-y-1.5">
          <label
            htmlFor="shared-link-input"
            className="block text-xs font-semibold text-slate-800"
          >
            {t(languageMode, UI_COPY.localDevice.linkLabel)}
          </label>
          <input
            id="shared-link-input"
            type="text"
            value={customLink}
            onChange={(e) => onCustomLinkChange(e.target.value)}
            placeholder={t(languageMode, UI_COPY.localDevice.linkPlaceholder)}
            className="w-full px-3.5 py-2 text-xs font-mono text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
          />
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {QUICK_LINK_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => onCustomLinkChange(preset.url)}
                className="px-2 py-1 text-[11px] font-medium text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 rounded transition-colors whitespace-nowrap"
              >
                + {isMl ? preset.mlLabel : preset.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onSendSelectedDirectly}
          disabled={!canSendDirect}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed bg-slate-900 text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          <Send className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t(languageMode, UI_COPY.localDevice.sendSelectedBtn)}</span>
        </button>
      </div>
    </section>
  );
}
