import { Bookmark, Maximize2, Minimize2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { buildTzMailtoHref } from '../config/contact';
import { CurrencyCode, FlagshipTerminal } from '../types/ibs';
import { BrandLogo } from './BrandLogo';
import { TerminalPreview } from './TerminalPreview';

interface FlagshipModalProps {
  terminal: FlagshipTerminal | null;
  currency: CurrencyCode;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
  onOrderSimilar: (terminal: FlagshipTerminal) => void;
}

export function FlagshipModal({
  terminal,
  currency,
  isSaved,
  onToggleSave,
  onClose,
  onOrderSimilar,
}: FlagshipModalProps) {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setZoomed(false);
  }, [terminal?.id]);

  useEffect(() => {
    if (!terminal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (zoomed) {
          setZoomed(false);
        } else {
          onClose();
        }
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [terminal, zoomed, onClose]);

  if (!terminal) return null;

  const orderMailtoHref = buildTzMailtoHref({
    name: terminal.name,
    category: terminal.categoryLabel,
    currency,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#05080f]/85 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="flagship-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="ibs-modal-dialog ibs-animate-in w-full max-w-[1160px] max-h-[92vh] overflow-y-auto bg-[#121a2a] border border-[#354764] rounded-sm">
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 bg-[#121a2a] border-b border-[#243147]">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo variant="mark" className="hidden sm:inline-flex" />
            <div className="min-w-0">
              <div className="text-xs text-slate-400">
                <span>{terminal.categoryLabel}</span>
                <span className="mx-2 text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono-tabular">Local-First</span>
              </div>
              <h3
                id="flagship-modal-title"
                className="text-lg sm:text-xl font-semibold text-white truncate"
              >
                {terminal.name}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(terminal.id)}
              className={`inline-flex items-center justify-center min-h-[44px] px-3 gap-1.5 text-xs font-medium border rounded-sm transition-colors duration-150 cursor-pointer ${
                isSaved
                  ? 'border-[#f0a01c] text-[#f0a01c] bg-[#f0a01c]/10'
                  : 'border-[#243147] text-slate-300 hover:border-[#354764] hover:text-white'
              }`}
              aria-pressed={isSaved}
              aria-label={isSaved ? 'Убрать из избранного' : 'Сохранить в избранное'}
            >
              <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">{isSaved ? 'В избранном' : 'В закладки'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-slate-300 border border-[#243147] rounded-sm hover:border-[#354764] hover:text-white transition-colors duration-150 cursor-pointer"
              aria-label="Закрыть окно"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Fold-aware split body: Description/AEO left, Preview right */}
        <div className="p-4 sm:p-6">
          {zoomed ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-slate-400">
                  Увеличенный просмотр экрана терминала · нажмите Escape для возврата
                </p>
                <button
                  type="button"
                  onClick={() => setZoomed(false)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-xs font-medium text-slate-200 border border-[#243147] rounded-sm hover:border-[#354764] cursor-pointer whitespace-nowrap"
                >
                  <Minimize2 className="w-4 h-4" />
                  Свернуть
                </button>
              </div>
              <TerminalPreview terminal={terminal} aspectClass="aspect-[16/9]" />
            </div>
          ) : (
            <div className="ibs-modal-split">
              {/* Left segment: AEO structured description */}
              <div className="space-y-5 min-w-0">
                <div>
                  <p className="text-sm sm:text-[0.95rem] font-medium text-slate-200 mb-1.5">
                    {terminal.subtitle}
                  </p>
                  <p className="text-sm text-slate-400 leading-relaxed">{terminal.summary}</p>
                </div>

                {/* Metrics strip */}
                <div className="grid grid-cols-3 gap-3 py-3 border-y border-[#243147]">
                  {terminal.metrics.map((metric) => (
                    <div key={metric.label} className="min-w-0">
                      <div className="text-[11px] text-slate-400 truncate">{metric.label}</div>
                      <div className="mt-1 text-sm sm:text-base font-semibold font-mono-tabular text-slate-100">
                        {metric.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* AEO Micro-answers */}
                <dl className="space-y-3.5 text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-slate-300 mb-1">Что решает</dt>
                    <dd className="text-slate-400 leading-relaxed">{terminal.aeo.solves}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-300 mb-1">Кому подходит</dt>
                    <dd className="text-slate-400 leading-relaxed">{terminal.aeo.audience}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-300 mb-1">
                      Контур безопасности
                    </dt>
                    <dd className="text-slate-400 leading-relaxed">{terminal.aeo.security}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-300 mb-1">Формат отчётности</dt>
                    <dd className="text-slate-400 leading-relaxed">{terminal.aeo.outputs}</dd>
                  </div>
                </dl>

                {/* Modules list */}
                <div className="pt-2 border-t border-[#243147]">
                  <h4 className="text-xs font-semibold text-slate-300 mb-2">Ключевые модули</h4>
                  <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-400">
                    {terminal.modules.map((mod) => (
                      <li key={mod} className="flex items-start gap-2">
                        <span className="text-[#f0a01c] mt-0.5 shrink-0">—</span>
                        <span>{mod}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <a
                    href={orderMailtoHref}
                    onClick={(event) => {
                      event.preventDefault();
                      onOrderSimilar(terminal);
                    }}
                    className="inline-flex items-center justify-center min-h-[44px] px-5 text-sm font-semibold text-[#0b111d] bg-[#f0a01c] hover:bg-[#f5b03d] rounded-sm transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    Заказать аналогичное решение
                  </a>
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center justify-center min-h-[44px] px-4 text-sm font-medium text-slate-300 border border-[#243147] hover:border-[#354764] hover:text-white rounded-sm transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    К списку
                  </button>
                </div>
              </div>

              {/* Right segment: Enlarged screen preview */}
              <div className="space-y-3 min-w-0">
                <div className="relative">
                  <TerminalPreview terminal={terminal} aspectClass="aspect-[16/9]" />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    Реальный интерфейс терминала · данные сохраняются в браузере
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoomed(true)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-xs font-medium text-slate-200 border border-[#243147] rounded-sm hover:border-[#354764] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Увеличить
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
