import { useState } from 'react';
import { AlertCircle, Check, Copy, ExternalLink } from 'lucide-react';
import { UI_COPY, getDirectoryErrorMessage, t } from '../data/translations';
import { DirectoryPickerErrorReason, LanguageMode } from '../types/transfer';

interface DirectoryErrorBannerProps {
  languageMode: LanguageMode;
  errorReason: DirectoryPickerErrorReason;
  onCopiedUrl?: () => void;
}

export function DirectoryErrorBanner({
  languageMode,
  errorReason,
  onCopiedUrl,
}: DirectoryErrorBannerProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const appUrl = typeof window !== 'undefined' ? window.location.href : '#';

  const handleCopyUrl = () => {
    if (typeof window !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setCopiedUrl(true);
    onCopiedUrl?.();
    window.setTimeout(() => setCopiedUrl(false), 1800);
  };

  return (
    <div
      role="alert"
      className="p-3 bg-amber-50 border border-amber-200 rounded-lg space-y-2.5 text-xs text-amber-950"
    >
      <div className="flex items-start gap-2">
        <AlertCircle className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" aria-hidden="true" />
        <p className="leading-relaxed">
          {getDirectoryErrorMessage(languageMode, errorReason)}
        </p>
      </div>

      {errorReason === 'blocked_iframe' && (
        <div className="pl-6 flex flex-wrap items-center gap-2">
          <a
            href={appUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t(languageMode, UI_COPY.pairing.openFullTabBtn)}</span>
          </a>

          <button
            type="button"
            onClick={handleCopyUrl}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-900 bg-white hover:bg-amber-100/60 border border-amber-300 rounded-md transition-colors whitespace-nowrap"
          >
            {copiedUrl ? (
              <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              {copiedUrl
                ? t(languageMode, UI_COPY.pairing.copiedCode)
                : t(languageMode, UI_COPY.pairing.copyAppUrlBtn)}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
