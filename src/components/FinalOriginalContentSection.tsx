import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Folder,
  Link2,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { UI_COPY, t } from '../data/translations';
import { LanguageMode, ReceivedItem } from '../types/transfer';

interface FinalOriginalContentSectionProps {
  languageMode: LanguageMode;
  receivedItems: ReceivedItem[];
  selectedItemId: string | null;
  onSelectItem: (id: string) => void;
  onCopyOriginal: (item: ReceivedItem) => void;
  onShareOriginal: (item: ReceivedItem) => void;
  onDownloadUnmodified: (item: ReceivedItem) => void;
}

export function FinalOriginalContentSection({
  languageMode,
  receivedItems,
  selectedItemId,
  onSelectItem,
  onCopyOriginal,
  onShareOriginal,
  onDownloadUnmodified,
}: FinalOriginalContentSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sharedId, setSharedId] = useState<string | null>(null);

  const isMl = languageMode === 'ml';
  const activeItem =
    receivedItems.find((item) => item.id === selectedItemId) ??
    receivedItems[0] ??
    null;

  const handleCopy = (item: ReceivedItem) => {
    onCopyOriginal(item);
    setCopiedId(item.id);
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === item.id ? null : cur));
    }, 1800);
  };

  const handleShare = (item: ReceivedItem) => {
    onShareOriginal(item);
    setSharedId(item.id);
    window.setTimeout(() => {
      setSharedId((cur) => (cur === item.id ? null : cur));
    }, 2200);
  };

  return (
    <section
      id="final-original-content"
      aria-labelledby="final-original-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Section Header */}
      <div className="px-6 py-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-slate-50/60">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-blue-700">
              {UI_COPY.finalOriginal.title.en}
            </span>
            <span aria-hidden="true">·</span>
            <span>{UI_COPY.finalOriginal.title.ml}</span>
          </div>
          <h2
            id="final-original-heading"
            className="text-lg font-semibold text-slate-900"
          >
            {t(languageMode, UI_COPY.finalOriginal.title)}
          </h2>
          <p className="text-sm text-slate-600">
            {t(languageMode, UI_COPY.finalOriginal.subtitle)}
          </p>
        </div>

        {activeItem && (
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 shrink-0">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t(languageMode, UI_COPY.finalOriginal.integrityVerified)}</span>
          </div>
        )}
      </div>

      {!activeItem ? (
        <div className="p-8 text-center text-sm text-slate-500">
          {t(languageMode, UI_COPY.finalOriginal.emptyMessage)}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* Left: Delivered Original Folders & Links Selector */}
          <div className="flex flex-col">
            <div className="px-5 py-3 bg-slate-50/40 border-b border-slate-200">
              <h3 className="text-xs font-semibold text-slate-700">
                {t(languageMode, UI_COPY.finalOriginal.selectorHeading)} (
                <span className="tabular-nums">{receivedItems.length}</span>)
              </h3>
            </div>
            <div className="divide-y divide-slate-200 max-h-[420px] overflow-y-auto">
              {receivedItems.map((item) => {
                const isSelected = item.id === activeItem.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectItem(item.id)}
                    className={`w-full px-5 py-3.5 text-left flex items-start gap-3 transition-colors ${
                      isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0" aria-hidden="true">
                      {item.kind === 'folder' ? (
                        <Folder className="w-4 h-4 text-blue-600" />
                      ) : (
                        <Link2 className="w-4 h-4 text-emerald-700" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold truncate ${
                          isSelected ? 'text-blue-900' : 'text-slate-900'
                        }`}
                      >
                        {isMl ? item.mlName : item.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5 tabular-nums">
                        {item.sizeOrDomain} · {item.receivedAt}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Exact Unaltered Final Folder/Link Details & Share Actions */}
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50/70 border border-slate-200 rounded-lg space-y-1">
                <span className="text-xs font-medium text-slate-500 block">
                  {t(languageMode, UI_COPY.finalOriginal.exactNameLabel)}
                </span>
                <p className="text-sm font-semibold text-slate-900 break-words">
                  {isMl ? activeItem.mlName : activeItem.name}
                </p>
                {isMl && activeItem.mlName !== activeItem.name && (
                  <p className="text-xs font-mono text-slate-500 break-all">
                    {activeItem.name}
                  </p>
                )}
              </div>

              <div className="p-4 bg-slate-50/70 border border-slate-200 rounded-lg space-y-1">
                <span className="text-xs font-medium text-slate-500 block">
                  {t(languageMode, UI_COPY.finalOriginal.formatIndicatorLabel)}
                </span>
                <p className="text-sm font-semibold text-slate-900">
                  {isMl
                    ? activeItem.mlFormatLabel ?? activeItem.sizeOrDomain
                    : activeItem.formatLabel ?? activeItem.sizeOrDomain}
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {activeItem.sizeOrDomain}
                </p>
              </div>

              <div className="p-4 bg-slate-50/70 border border-slate-200 rounded-lg space-y-1">
                <span className="text-xs font-medium text-slate-500 block">
                  {t(languageMode, UI_COPY.finalOriginal.sourceRefLabel)}
                </span>
                <p className="text-xs font-mono text-slate-800 break-all">
                  {activeItem.originalSourcePath}
                </p>
              </div>

              <div className="p-4 bg-slate-50/70 border border-slate-200 rounded-lg space-y-1">
                <span className="text-xs font-medium text-slate-500 block">
                  {t(languageMode, UI_COPY.finalOriginal.integrityLabel)}
                </span>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(languageMode, UI_COPY.finalOriginal.integrityVerified)}</span>
                </div>
                <p className="text-xs font-mono text-slate-500 tabular-nums">
                  {activeItem.integrityHash}
                </p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-700">
                  {t(languageMode, UI_COPY.finalOriginal.originalContentsLabel)}
                </h3>
                <span className="text-xs font-mono text-slate-500 truncate max-w-md">
                  {activeItem.pathOrUrl}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isMl && activeItem.mlSummary
                  ? activeItem.mlSummary
                  : activeItem.summary}
              </p>
            </div>

            {/* Direct Share & Unmodified Export Actions */}
            <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleCopy(activeItem)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
              >
                {copiedId === activeItem.id ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>
                  {copiedId === activeItem.id
                    ? t(languageMode, UI_COPY.finalOriginal.copiedLabel)
                    : t(languageMode, UI_COPY.finalOriginal.copyOriginalBtn)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleShare(activeItem)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap"
              >
                {sharedId === activeItem.id ? (
                  <Check className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                ) : (
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>
                  {sharedId === activeItem.id
                    ? t(languageMode, UI_COPY.finalOriginal.sharedLabel)
                    : t(languageMode, UI_COPY.finalOriginal.shareOriginalBtn)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onDownloadUnmodified(activeItem)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t(languageMode, UI_COPY.finalOriginal.downloadUnmodifiedBtn)}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
