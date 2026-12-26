import { Calculator, FileSpreadsheet, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { IndustryPreviewKey, MEDIA_REGISTRY, TerminalMediaEntry } from '../data/media';
import { IndustryCategory } from '../types/ibs';

interface IndustryPreviewProps {
  solutionId: string;
  category: Exclude<IndustryCategory, 'Все'>;
  solutionName: string;
  formatLabel: string;
  aspectClass?: string;
  /** Режим отображения: cover для карточек, contain для модального окна и полного просмотра */
  fit?: 'cover' | 'contain';
  className?: string;
}

const PREVIEW_CATEGORIES: ReadonlyArray<IndustryPreviewKey> = [
  'Недвижимость',
  'Ивент-индустрия',
  'Юристы',
  'Бьюти-сектор',
  'Грузчики и логистика',
];

function isPreviewCategory(
  category: Exclude<IndustryCategory, 'Все'>,
): category is IndustryPreviewKey {
  return (PREVIEW_CATEGORIES as readonly string[]).includes(category);
}

function resolveMedia(
  solutionId: string,
  category: Exclude<IndustryCategory, 'Все'>,
): TerminalMediaEntry | null {
  if (solutionId in MEDIA_REGISTRY.solutionPreviews) {
    return MEDIA_REGISTRY.solutionPreviews[solutionId];
  }
  if (isPreviewCategory(category)) {
    return MEDIA_REGISTRY.industries[category];
  }
  return null;
}

export function IndustryPreview({
  solutionId,
  category,
  solutionName,
  formatLabel,
  aspectClass = 'aspect-[16/9]',
  fit = 'cover',
  className = '',
}: IndustryPreviewProps) {
  const [stage, setStage] = useState<'primary' | 'local-slot' | 'schematic'>('primary');

  useEffect(() => {
    setStage('primary');
  }, [solutionId]);

  const media = resolveMedia(solutionId, category);

  // Для категории «Другие ниши» — аккуратная карточка-заглушка с бейджем формата (PDF/CSV/расчёт)
  if (!media) {
    return (
      <div
        className={`relative w-full overflow-hidden bg-[#0e1524] border-b border-[#243147] ${aspectClass} ${className} flex flex-col justify-between p-4`}
        aria-label={`Макет простого Local-First калькулятора: ${solutionName}`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-tabular text-slate-300">
            <Calculator className="w-3.5 h-3.5 text-[#f0a01c]" />
            <span>Local-First</span>
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono-tabular font-medium text-slate-200 bg-[#172136] border border-[#354764] rounded-sm whitespace-nowrap">
            PDF / CSV / расчёт
          </span>
        </div>

        <svg
          viewBox="0 0 320 84"
          className="w-full h-auto opacity-85 my-1"
          fill="none"
          aria-hidden="true"
        >
          <rect x="0" y="6" width="96" height="32" rx="2" fill="#141e31" stroke="#243147" />
          <rect x="108" y="6" width="96" height="32" rx="2" fill="#141e31" stroke="#243147" />
          <rect x="216" y="6" width="104" height="32" rx="2" fill="#141e31" stroke="#243147" />
          <rect x="10" y="16" width="44" height="5" rx="1" fill="#475569" />
          <rect x="10" y="25" width="62" height="6" rx="1" fill="#f0a01c" opacity="0.85" />
          <rect x="118" y="16" width="48" height="5" rx="1" fill="#475569" />
          <rect x="118" y="25" width="56" height="6" rx="1" fill="#28b47e" opacity="0.85" />
          <rect x="226" y="16" width="52" height="5" rx="1" fill="#475569" />
          <rect x="226" y="25" width="68" height="6" rx="1" fill="#3b82f6" opacity="0.85" />
          <rect x="0" y="48" width="320" height="30" rx="2" fill="#121a2a" stroke="#243147" />
          <rect x="12" y="59" width="120" height="6" rx="1" fill="#334155" />
          <rect x="234" y="56" width="74" height="12" rx="2" fill="#1b273d" stroke="#354764" />
        </svg>

        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
          <span className="truncate">{formatLabel}</span>
          <span className="inline-flex items-center gap-2 shrink-0 text-slate-400">
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    );
  }

  if (stage === 'schematic') {
    return (
      <div
        className={`relative w-full overflow-hidden bg-[#0e1524] border-b border-[#243147] ${aspectClass} ${className}`}
        role="img"
        aria-label={media.alt}
      >
        <svg viewBox="0 0 640 360" className="w-full h-full" fill="none">
          <rect width="640" height="360" fill="#0e1524" />
          <rect x="24" y="24" width="592" height="44" rx="4" fill="#121b2d" stroke="#243147" />
          <rect x="42" y="41" width="180" height="10" rx="2" fill="#cbd5e1" opacity="0.8" />
          <rect x="24" y="88" width="136" height="62" rx="4" fill="#141e31" stroke="#243147" />
          <rect x="176" y="88" width="136" height="62" rx="4" fill="#141e31" stroke="#243147" />
          <rect x="328" y="88" width="136" height="62" rx="4" fill="#141e31" stroke="#243147" />
          <rect x="480" y="88" width="136" height="62" rx="4" fill="#141e31" stroke="#243147" />
          <rect x="24" y="170" width="288" height="164" rx="4" fill="#141e31" stroke="#243147" />
          <rect x="328" y="170" width="288" height="164" rx="4" fill="#141e31" stroke="#243147" />
          <polyline
            points="356,292 414,264 472,250 530,224 588,204"
            stroke={media.accentHex}
            strokeWidth="3"
            fill="none"
          />
          <rect x="48" y="206" width="220" height="10" rx="2" fill="#334155" />
          <rect x="48" y="236" width="180" height="10" rx="2" fill="#243147" />
          <rect x="48" y="266" width="204" height="10" rx="2" fill="#243147" />
          <rect x="48" y="296" width="150" height="10" rx="2" fill={media.accentHex} opacity="0.7" />
        </svg>
        <div className="absolute inset-x-0 bottom-0 px-3 py-2 bg-[#0b111d]/90 border-t border-[#243147] flex items-center justify-between text-xs text-slate-300">
          <span className="font-medium truncate">{media.label}</span>
          <span className="font-mono-tabular text-slate-400 shrink-0 ml-2">PDF / CSV</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#0e1524] ${
        fit === 'cover' ? 'border-b border-[#243147]' : ''
      } ${aspectClass} ${className}`}
    >
      <img
        src={stage === 'primary' ? media.primary : media.localSlot}
        alt={media.alt}
        className={`w-full h-full ${
          fit === 'contain' ? 'object-contain bg-[#0a101b]' : 'object-cover object-top'
        }`}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setStage((prev) => (prev === 'primary' ? 'local-slot' : 'schematic'))}
      />
    </div>
  );
}
