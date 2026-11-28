import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FolderOpen,
  Globe,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { UI_COPY, t } from '../data/translations';
import { LanguageMode, ReceivedItem } from '../types/transfer';

interface PreviewModalProps {
  item: ReceivedItem | null;
  mode: 'preview' | 'open';
  languageMode: LanguageMode;
  onClose: () => void;
  onCopyOriginal: (item: ReceivedItem) => void;
  onShareOriginal: (item: ReceivedItem) => void;
  onDownload: (item: ReceivedItem) => void;
}

export function PreviewModal({
  item,
  mode,
  languageMode,
  onClose,
  onCopyOriginal,
  onShareOriginal,
  onDownload,
}: PreviewModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) return null;

  const isMl = languageMode === 'ml';

  const handleCopyPath = () => {
    onCopyOriginal(item);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-blue-700">
              {mode === 'open'
                ? t(languageMode, UI_COPY.modal.openedHeader)
                : t(languageMode, UI_COPY.modal.previewHeader)}
            </p>
            <h3
              id="preview-modal-title"
              className="mt-1 text-lg font-semibold text-slate-900 truncate"
            >
              {isMl ? item.mlName : item.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(languageMode, UI_COPY.modal.done)}
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
            <span className="font-medium text-slate-800">
              {t(languageMode, UI_COPY.relay.kinds[item.kind])}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{item.sizeOrDomain}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {t(languageMode, UI_COPY.modal.receivedPrefix)} {item.receivedAt}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(languageMode, UI_COPY.modal.syncedStatus)}</span>
            </span>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-slate-500">
                {item.kind === 'link'
                  ? t(languageMode, UI_COPY.modal.resolvedUrl)
                  : t(languageMode, UI_COPY.modal.targetPath)}
              </span>
              <button
                type="button"
                onClick={handleCopyPath}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>
                  {copied
                    ? t(languageMode, UI_COPY.modal.copied)
                    : t(languageMode, UI_COPY.modal.copy)}
                </span>
              </button>
            </div>
            <p className="font-mono text-xs text-slate-900 break-all">
              {item.originalSourcePath}
            </p>
            <p className="text-[11px] font-mono text-slate-500 tabular-nums">
              {item.integrityHash}
            </p>
          </div>

          <div className="p-4 bg-white border border-slate-200 rounded-lg flex items-start gap-3">
            {item.kind === 'link' ? (
              <Globe className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" aria-hidden="true" />
            ) : (
              <FolderOpen className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" aria-hidden="true" />
            )}
            <div className="space-y-1 text-sm text-slate-700">
              <p className="font-medium text-slate-900">
                {item.kind === 'link'
                  ? t(languageMode, UI_COPY.modal.linkIntactTitle)
                  : t(languageMode, UI_COPY.modal.folderSummaryTitle)}
              </p>
              <p className="text-xs text-slate-500 leading-relaxed">
                {item.kind === 'link'
                  ? t(languageMode, UI_COPY.modal.linkHelpText)
                  : t(languageMode, UI_COPY.modal.folderHelpText)}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500 tabular-nums truncate max-w-xs">
            {item.fromCommand
              ? `${t(languageMode, UI_COPY.modal.viaPrefix)}: "${item.fromCommand}"`
              : t(languageMode, UI_COPY.modal.directRelay)}
          </span>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onShareOriginal(item)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(languageMode, UI_COPY.modal.shareItem)}</span>
            </button>
            <button
              type="button"
              onClick={() => onDownload(item)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(languageMode, UI_COPY.modal.downloadPackage)}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t(languageMode, UI_COPY.modal.done)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
