import { ArrowDown, Check, Copy, ExternalLink, Mail, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { buildTzMailtoHref, buildTzTemplate, IBS_EMAIL, IBS_TELEGRAM } from '../config/contact';
import { CurrencyCode } from '../types/ibs';
import { BrandLogo } from './BrandLogo';

export interface RequestModalContext {
  name: string;
  category: string;
  prefillOption: string;
}

interface RequestModalProps {
  context: RequestModalContext | null;
  currency: CurrencyCode;
  onClose: () => void;
  onSaveDraft: (patch: { selectedItem: string; description: string; currency: CurrencyCode }) => void;
  onGoToFullForm: (prefillOption: string) => void;
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
}

export function RequestModal({
  context,
  currency,
  onClose,
  onSaveDraft,
  onGoToFullForm,
}: RequestModalProps) {
  const [copiedNotice, setCopiedNotice] = useState(false);

  useEffect(() => {
    setCopiedNotice(false);
  }, [context?.name, context?.category]);

  useEffect(() => {
    if (!context) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [context, onClose]);

  if (!context) return null;

  const templateText = buildTzTemplate({
    name: context.name,
    category: context.category,
    currency,
  });

  const mailtoHref = buildTzMailtoHref({
    name: context.name,
    category: context.category,
    currency,
    customBody: templateText,
  });

  const handleCopyAndSave = async () => {
    onSaveDraft({
      selectedItem: context.prefillOption,
      description: `Интересует: ${context.name} (${context.category}). Формат: Local-First / localStorage / экспорт PDF/CSV. Валюта: ${currency}. Только асинхронная текстовая переписка.`,
      currency,
    });
    const ok = await copyTextSafe(`${templateText}\n\nE-mail для отправки: ${IBS_EMAIL}`);
    if (ok) {
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 3200);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#05080f]/85 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="ibs-modal-dialog ibs-animate-in w-full max-w-[700px] max-h-[92vh] overflow-y-auto bg-[#121a2a] border border-[#354764] rounded-sm">
        {/* Header with BrandLogo */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 bg-[#121a2a] border-b border-[#243147]">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo variant="mark" className="hidden sm:inline-flex" />
            <div className="min-w-0">
              <div className="text-xs text-slate-400">
                <span>{context.category}</span>
                <span className="mx-2 text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono-tabular">Local-First</span>
              </div>
              <h3
                id="request-modal-title"
                className="text-base sm:text-lg font-semibold text-white truncate"
              >
                Запрос ТЗ: {context.name}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-slate-300 border border-[#243147] rounded-sm hover:border-[#354764] hover:text-white transition-colors duration-150 cursor-pointer shrink-0"
            aria-label="Закрыть окно заявки"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 space-y-5">
          <p className="text-sm text-slate-300 leading-relaxed">
            Коммуникация ведётся только в формате асинхронной текстовой переписки (без звонков).
            Письмо и шаблон ТЗ подготовлены для адреса{' '}
            <a
              href={mailtoHref}
              className="font-mono-tabular font-medium text-[#f0a01c] hover:underline"
            >
              {IBS_EMAIL}
            </a>
            .
          </p>

          <div className="p-4 bg-[#0b111d] border border-[#243147] rounded-sm">
            <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#1c273b]">
              <span className="text-xs font-semibold text-slate-200">
                Предзаполненный шаблон ТЗ
              </span>
              <span className="text-[11px] font-mono-tabular text-slate-400">
                Валюта: {currency}
              </span>
            </div>
            <pre className="text-xs font-mono-tabular text-slate-300 whitespace-pre-wrap break-words leading-relaxed max-h-56 overflow-y-auto">
              {templateText}
            </pre>
          </div>

          {/* Two equal-weight primary buttons */}
          <div className="grid sm:grid-cols-2 gap-3">
            <a
              href={mailtoHref}
              onClick={() =>
                onSaveDraft({
                  selectedItem: context.prefillOption,
                  description: `Интересует: ${context.name} (${context.category}). Формат: Local-First / localStorage / экспорт PDF/CSV. Валюта: ${currency}. Только асинхронная текстовая переписка.`,
                  currency,
                })
              }
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 text-sm font-semibold text-[#0b111d] bg-[#f0a01c] hover:bg-[#f5b03d] border border-[#f0a01c] rounded-sm transition-colors duration-150 text-center"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>Открыть в почте (mailto)</span>
            </a>

            <button
              type="button"
              onClick={handleCopyAndSave}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 text-sm font-semibold text-slate-100 bg-[#172136] hover:bg-[#1f2d47] border border-[#354764] hover:border-[#f0a01c] rounded-sm transition-colors duration-150 cursor-pointer text-center"
            >
              {copiedNotice ? (
                <Check className="w-4 h-4 text-[#28b47e] shrink-0" />
              ) : (
                <Copy className="w-4 h-4 shrink-0" />
              )}
              <span>
                {copiedNotice
                  ? 'Скопировано и сохранено'
                  : 'Скопировать шаблон ТЗ и e-mail'}
              </span>
            </button>
          </div>

          {copiedNotice && (
            <div
              role="status"
              className="px-3.5 py-2.5 text-xs text-[#6ee7b7] bg-[#0f241f] border border-[#28b47e]/60 rounded-sm ibs-animate-in"
            >
              Шаблон ТЗ и адрес {IBS_EMAIL} скопированы в буфер обмена. Черновик сохранён локально
              в браузере (localStorage).
            </div>
          )}

          <div className="pt-3 border-t border-[#243147] flex flex-wrap items-center justify-between gap-2.5">
            <a
              href={IBS_TELEGRAM}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 text-xs font-medium text-slate-200 border border-[#243147] hover:border-[#f0a01c] hover:text-white rounded-sm transition-colors duration-150 whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#f0a01c]" />
              Обсудить задачу в Telegram
            </a>
            <button
              type="button"
              onClick={() => onGoToFullForm(context.prefillOption)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 text-xs font-medium text-slate-200 border border-[#243147] hover:border-[#354764] hover:text-white rounded-sm transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <ArrowDown className="w-3.5 h-3.5" />
              Полная форма с PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
