import { useState } from 'react';
import { MEDIA_REGISTRY } from '../data/media';

interface BrandLogoProps {
  /** Визуальный вариант отображения: full (полигональный знак + стек IBS), compact (для хедера/модалок), mark (только знак) */
  variant?: 'full' | 'compact' | 'mark';
  className?: string;
}

/**
 * Основной компонент логотипа Intelligent Business Systems® (IBS®).
 * 1. Основной источник: очищенный прозрачный PNG из прикреплённого файла (без тёмной кубической подложки).
 * 2. Промежуточный резерв: исходный файл с безопасной CSS-обработкой (mix-blend-mode + обрезка контура).
 * 3. Финальный fallback при ошибке загрузки (onError): строгий геометрический векторный знак IBS.
 */
export function BrandLogo({ variant = 'compact', className = '' }: BrandLogoProps) {
  const [stage, setStage] = useState<'clean' | 'blended' | 'vector'>('clean');

  const handleImageError = () => {
    setStage((prev) => (prev === 'clean' ? 'blended' : 'vector'));
  };

  if (stage === 'vector') {
    const iconSize = variant === 'full' ? 'h-10 w-10' : variant === 'mark' ? 'h-7 w-7' : 'h-8 w-8';

    return (
      <span className={`inline-flex items-center gap-2.5 shrink-0 select-none ${className}`}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 64 64"
          fill="none"
          role="img"
          aria-label={MEDIA_REGISTRY.logo.alt}
          className={`${iconSize} shrink-0`}
        >
          <polygon
            points="32,4 56,18 56,46 32,60 8,46 8,18"
            stroke="#E2E8F0"
            strokeWidth="2.5"
            fill="none"
          />
          <polygon
            points="32,12 49,22 49,42 32,52 15,42 15,22"
            stroke="#F0A01C"
            strokeWidth="1.5"
            fill="none"
          />
          <path
            d="M32 4V18M56 18L44 25M56 46L44 39M32 60V46M8 46L20 39M8 18L20 25"
            stroke="#94A3B8"
            strokeWidth="1.75"
          />
          <rect
            x="26"
            y="26"
            width="12"
            height="12"
            transform="rotate(45 32 32)"
            fill="#E2E8F0"
          />
          <rect
            x="29"
            y="29"
            width="6"
            height="6"
            transform="rotate(45 32 32)"
            fill="#0B111D"
          />
        </svg>

        {variant !== 'mark' && (
          <span className="inline-flex flex-col leading-none">
            <span className="text-[1rem] font-bold tracking-tight text-slate-100 whitespace-nowrap">
              IBS<sup className="text-[0.6em] font-medium text-slate-400 ml-0.5">®</sup>
            </span>
            {variant === 'full' && (
              <span className="mt-1 text-[9px] font-medium tracking-[0.18em] text-slate-400 whitespace-nowrap">
                INTELLIGENT BUSINESS SYSTEMS
              </span>
            )}
          </span>
        )}
      </span>
    );
  }

  const heightClass =
    variant === 'full'
      ? 'h-12 sm:h-14 w-auto max-w-[320px]'
      : variant === 'mark'
        ? 'h-9 w-9'
        : 'h-9 sm:h-10 w-auto max-w-[165px]';

  if (stage === 'blended') {
    return (
      <span
        className={`inline-flex items-center shrink-0 select-none overflow-hidden rounded-sm ${className}`}
      >
        <img
          src={MEDIA_REGISTRY.logo.rawSource}
          alt={MEDIA_REGISTRY.logo.alt}
          className={`${heightClass} object-contain ibs-logo-blend-fallback`}
          referrerPolicy="no-referrer"
          onError={handleImageError}
        />
      </span>
    );
  }

  const primarySrc = variant === 'mark' ? MEDIA_REGISTRY.logo.mark : MEDIA_REGISTRY.logo.clean;

  return (
    <span className={`inline-flex items-center shrink-0 select-none ${className}`}>
      <img
        src={primarySrc}
        alt={MEDIA_REGISTRY.logo.alt}
        className={`${heightClass} object-contain ibs-logo-clean`}
        referrerPolicy="no-referrer"
        onError={handleImageError}
      />
    </span>
  );
}
