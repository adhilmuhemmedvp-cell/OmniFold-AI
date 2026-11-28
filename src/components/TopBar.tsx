import { Languages, RotateCcw } from 'lucide-react';
import { UI_COPY, t } from '../data/translations';
import { LanguageMode } from '../types/transfer';

interface TopBarProps {
  languageMode: LanguageMode;
  onToggleLanguage: () => void;
  onResetWorkspace: () => void;
}

export function TopBar({
  languageMode,
  onToggleLanguage,
  onResetWorkspace,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#transfer-studio"
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          {t(languageMode, UI_COPY.brandTitle)}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#transfer-studio"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t(languageMode, UI_COPY.nav.studio)}
          </a>
          <a
            href="#cloud-relay"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t(languageMode, UI_COPY.nav.relay)}
          </a>
          <a
            href="#transfer-log"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t(languageMode, UI_COPY.nav.log)}
          </a>
          <a
            href="#final-original-content"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t(languageMode, UI_COPY.nav.finalContent)}
          </a>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={t(languageMode, UI_COPY.languageToggle.ariaLabel)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Languages className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
            <span>
              {languageMode === 'en'
                ? UI_COPY.languageToggle.switchToMl
                : UI_COPY.languageToggle.switchToEn}
            </span>
          </button>

          <button
            type="button"
            onClick={onResetWorkspace}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t(languageMode, UI_COPY.resetWorkspace)}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
