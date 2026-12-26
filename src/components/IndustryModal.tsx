import { Bookmark, Maximize2, Minimize2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { buildTzMailtoHref } from '../config/contact';
import { CurrencyCode, IndustrySolution } from '../types/ibs';
import { BrandLogo } from './BrandLogo';
import { IndustryPreview } from './IndustryPreview';

interface IndustryModalProps {
  solution: IndustrySolution | null;
  currency: CurrencyCode;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
  onRequestSpec: (solution: IndustrySolution) => void;
}

export function IndustryModal({
  solution,
  currency,
  isSaved,
  onToggleSave,
  onClose,
  onRequestSpec,
}: IndustryModalProps) {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setZoomed(false);
  }, [solution?.id]);

  useEffect(() => {
    if (!solution) return;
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
  }, [solution, zoomed, onClose]);

  if (!solution) return null;

  const requestMailtoHref = buildTzMailtoHref({
    name: solution.name,
    category: solution.category,
    currency,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#05080f]/85 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="industry-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="ibs-modal-dialog ibs-animate-in w-full max-w-[1040px] max-h-[92vh] overflow-y-auto bg-[#121a2a] border border-[#354764] rounded-sm">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 bg-[#121a2a] border-b border-[#243147]">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo variant="mark" className="hidden sm:inline-flex" />
            <div className="min-w-0">
              <div className="text-xs text-slate-400">
                <span>{solution.category}</span>
                <span className="mx-2 text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span>{solution.formatLabel}</span>
              </div>
              <h3
                id="industry-modal-title"
                className="text-base sm:text-lg font-semibold text-white leading-snug"
              >
                {solution.name}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(solution.id)}
              className={`inline-flex items-center justify-center min-h-[44px] px-3 gap-1.5 text-xs font-medium border rounded-sm transition-colors duration-150 cursor-pointer ${
                isSaved
                  ? 'border-[#f0a01c] text-[#f0a01c] bg-[#f0a01c]/10'
                  : 'border-[#243147] text-slate-300 hover:border-[#354764] hover:text-white'
              }`}
              aria-pressed={isSaved}
              aria-label={isSaved ? 'Убрать из избранного' : 'Сохранить в избранное'}
            >
              <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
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

        <div className="p-4 sm:p-6">
          {zoomed ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-slate-400">
                  Полный экран превью · клик по изображению или Escape для возврата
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
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="block w-full border border-[#243147] overflow-hidden rounded-sm bg-[#0a101b] cursor-zoom-out"
                aria-label="Свернуть увеличенное изображение"
              >
                <IndustryPreview
                  solutionId={solution.id}
                  category={solution.category}
                  solutionName={solution.name}
                  formatLabel={solution.formatLabel}
                  aspectClass="aspect-[16/9] max-h-[74vh]"
                  fit="contain"
                />
              </button>
            </div>
          ) : (
            <div className="ibs-modal-split">
              {/* Left segment: AEO structured description */}
              <div className="space-y-5 min-w-0">
                <p className="text-sm text-slate-300 leading-relaxed">{solution.shortDesc}</p>

                <dl className="space-y-3.5 text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-slate-300 mb-1">Что решает</dt>
                    <dd className="text-slate-400 leading-relaxed">{solution.aeo.solves}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-300 mb-1">Кому подходит</dt>
                    <dd className="text-slate-400 leading-relaxed">{solution.aeo.audience}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-300 mb-1">
                      Контур безопасности
                    </dt>
                    <dd className="text-slate-400 leading-relaxed">{solution.aeo.security}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-300 mb-1">Формат выдачи</dt>
                    <dd className="text-slate-400 leading-relaxed">{solution.aeo.outputs}</dd>
                  </div>
                </dl>

                <div className="pt-3 border-t border-[#243147]">
                  <h4 className="text-xs font-semibold text-slate-300 mb-2">Состав модулей</h4>
                  <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-400">
                    {solution.modules.map((mod) => (
                      <li key={mod} className="flex items-start gap-2">
                        <span className="text-[#f0a01c] shrink-0">—</span>
                        <span>{mod}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <a
                    href={requestMailtoHref}
                    onClick={(event) => {
                      event.preventDefault();
                      onRequestSpec(solution);
                    }}
                    className="inline-flex items-center justify-center min-h-[44px] px-5 text-sm font-semibold text-[#0b111d] bg-[#f0a01c] hover:bg-[#f5b03d] rounded-sm transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    Запросить ТЗ
                  </a>
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center justify-center min-h-[44px] px-4 text-sm font-medium text-slate-300 border border-[#243147] hover:border-[#354764] hover:text-white rounded-sm transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    Закрыть
                  </button>
                </div>
              </div>

              {/* Right segment: Full uncropped contain preview (click to zoom) */}
              <div className="space-y-3 min-w-0">
                <button
                  type="button"
                  onClick={() => !solution.isSimpleCalculator && setZoomed(true)}
                  className={`block w-full border border-[#243147] overflow-hidden rounded-sm bg-[#0a101b] ${
                    !solution.isSimpleCalculator
                      ? 'cursor-zoom-in hover:border-[#354764] transition-colors duration-150'
                      : 'cursor-default'
                  }`}
                  aria-label={
                    solution.isSimpleCalculator
                      ? `Макет калькулятора ${solution.name}`
                      : `Увеличить изображение ${solution.name}`
                  }
                >
                  <IndustryPreview
                    solutionId={solution.id}
                    category={solution.category}
                    solutionName={solution.name}
                    formatLabel={solution.formatLabel}
                    aspectClass="aspect-[16/9]"
                    fit="contain"
                  />
                </button>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    {solution.isSimpleCalculator
                      ? 'Типовой Local-First калькулятор · PDF / CSV / расчёт'
                      : 'Нажмите на изображение, чтобы открыть на весь экран'}
                  </span>
                  {!solution.isSimpleCalculator && (
                    <button
                      type="button"
                      onClick={() => setZoomed(true)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-xs font-medium text-slate-200 border border-[#243147] rounded-sm hover:border-[#354764] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      Увеличить
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
