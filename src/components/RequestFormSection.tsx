import { Check, Copy, Download, ExternalLink, Loader2, Mail, RotateCcw, Send } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { IBS_EMAIL, IBS_TELEGRAM } from '../config/contact';
import { ALL_REQUEST_OPTIONS, CURRENCY_OPTIONS } from '../data/ibsData';
import { ContactChannel, CurrencyCode, RequestDraft, TaskFormat } from '../types/ibs';
import { downloadPdfBlob, generateTzPdf } from '../utils/generateTzPdf';
import { submitTzPackage, SubmitTzPackageResult } from '../utils/submitTzPackage';
import { BrandLogo } from './BrandLogo';

interface RequestFormSectionProps {
  draft: RequestDraft;
  onUpdateDraft: (patch: Partial<RequestDraft>) => void;
  onResetDraft: () => void;
  savedItemsLabels: string[];
}

const TASK_FORMATS: TaskFormat[] = [
  'Адаптация готового терминала',
  'Разработка под ключ',
  'Аудит и расчётная модель',
  'Техническое задание и прототип',
];

const CHANNELS: ContactChannel[] = [
  'Email',
  'Telegram',
  'WhatsApp',
  'Другой мессенджер',
];

function buildBriefText(draft: RequestDraft, savedItemsLabels: string[]): string {
  const currencyLabel =
    CURRENCY_OPTIONS.find((opt) => opt.code === draft.currency)?.label || draft.currency;

  const lines = [
    'ЗАЯВКА НА ТЕХНИЧЕСКОЕ ЗАДАНИЕ — Intelligent Business Systems®',
    'Формат коммуникации: асинхронно, текстом (без звонков)',
    '------------------------------------------------------------',
    `Направление / решение: ${draft.selectedItem || 'Не выбрано'}`,
    `Формат задачи: ${draft.taskFormat}`,
    `Валюта расчётов: ${currencyLabel}`,
    `Канал связи: ${draft.channel}`,
    `Контакт: ${draft.contact || 'не указан'}`,
  ];

  if (draft.nameOrCompany.trim()) {
    lines.push(`Имя / компания: ${draft.nameOrCompany.trim()}`);
  }

  if (savedItemsLabels.length > 0) {
    lines.push(`Отмечено в избранном (${savedItemsLabels.length}): ${savedItemsLabels.join('; ')}`);
  }

  lines.push(
    '------------------------------------------------------------',
    'Описание задачи и ожидаемого результата:',
    draft.description.trim() || '(уточняется)',
  );

  return lines.join('\n');
}

async function copyToClipboard(text: string): Promise<boolean> {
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

interface GeneratedResultState {
  briefText: string;
  filename: string;
  blob: Blob;
  docId: string;
  submitResult: SubmitTzPackageResult;
}

export function RequestFormSection({
  draft,
  onUpdateDraft,
  onResetDraft,
  savedItemsLabels,
}: RequestFormSectionProps) {
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [generated, setGenerated] = useState<GeneratedResultState | null>(null);

  const briefText = useMemo(
    () => buildBriefText(draft, savedItemsLabels),
    [draft, savedItemsLabels],
  );

  const handleCopy = async (textToCopy = briefText) => {
    const ok = await copyToClipboard(textToCopy);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.contact.trim()) {
      setErrorMsg('Укажите текстовый контакт для ответа (email или никнейм в мессенджере).');
      return;
    }
    if (draft.channel === 'Email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.contact.trim())) {
      setErrorMsg('Проверьте корректность адреса электронной почты.');
      return;
    }
    if (draft.description.trim().length < 10) {
      setErrorMsg('Опишите задачу чуть подробнее (минимум 10 символов).');
      return;
    }

    setErrorMsg(null);
    setIsGenerating(true);

    try {
      // 1. Генерируем локальный PDF с поддержкой кириллицы и выбранной валюты (incl. KZT)
      const { blob, filename, docId, createdAtIso } = await generateTzPdf(
        draft,
        savedItemsLabels,
      );

      // 2. Автоматически скачиваем PDF, чтобы пользователь мог прикрепить файл вручную
      downloadPdfBlob(blob, filename);

      // 3. Копируем готовый текст ТЗ в буфер обмена
      await copyToClipboard(briefText).then((ok) => {
        if (ok) {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 3000);
        }
      });

      // 4. Отправляем через единый обработчик submitTzPackage (webhook multipart или fallback)
      const submitResult = await submitTzPackage({
        payload: {
          docId,
          createdAtIso,
          recipientEmail: IBS_EMAIL,
          telegramUrl: IBS_TELEGRAM,
          draft,
          savedItems: savedItemsLabels,
          briefText,
        },
        pdfBlob: blob,
        filename,
      });

      setGenerated({
        briefText,
        filename,
        blob,
        docId,
        submitResult,
      });
    } catch {
      setErrorMsg('Не удалось сформировать PDF-файл. Попробуйте скопировать текст ТЗ вручную.');
    } finally {
      setIsGenerating(false);
    }
  };

  const mailtoHref = `mailto:${IBS_EMAIL}?subject=${encodeURIComponent(
    `IBS® Заявка на ТЗ (${draft.currency}): ${draft.selectedItem}`,
  )}&body=${encodeURIComponent(generated?.briefText ?? briefText)}`;

  return (
    <section
      id="contact"
      className="py-16 sm:py-20 border-t border-[#243147]"
      aria-labelledby="contact-heading"
    >
      <div className="max-w-[1220px] mx-auto ibs-safe-px">
        <div className="ibs-modal-split items-start">
          {/* Left column: Async process explanation */}
          <div className="space-y-6">
            <div className="space-y-3">
              <BrandLogo variant="full" />
              <div>
                <h2 id="contact-heading" className="ibs-h2 font-semibold text-white">
                  Асинхронная заявка на ТЗ
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Только текстовая переписка · без звонков и видеовстреч
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed max-w-[54ch]">
              Заполните параметры задачи — черновик автоматически сохраняется в браузере
              (localStorage). По нажатию «Сформировать ТЗ» создаётся локальный PDF-файл с выбранной
              валютой, а текст заявки копируется в буфер для отправки по почте или в Telegram.
            </p>

            <div className="space-y-3 pt-2 border-t border-[#243147] text-sm">
              <div className="flex items-start justify-between gap-4 py-1.5 border-b border-[#1c273b]">
                <span className="text-slate-400">Формат работы</span>
                <span className="text-slate-100 font-medium text-right">
                  Дистанционно по всему миру
                </span>
              </div>
              <div className="flex items-start justify-between gap-4 py-1.5 border-b border-[#1c273b]">
                <span className="text-slate-400">Каналы связи</span>
                <span className="text-slate-100 font-medium text-right">
                  Email · Telegram · Заявка
                </span>
              </div>
              <div className="flex items-start justify-between gap-4 py-1.5 border-b border-[#1c273b]">
                <span className="text-slate-400">Хранение черновика</span>
                <span className="text-slate-100 font-medium text-right font-mono-tabular">
                  localStorage (только у вас)
                </span>
              </div>
              <div className="flex items-start justify-between gap-4 py-1.5">
                <span className="text-slate-400">Валюты и выгрузки</span>
                <span className="text-slate-100 font-medium text-right font-mono-tabular">
                  RUB / KZT / EUR / USD · PDF / CSV
                </span>
              </div>
            </div>

            {savedItemsLabels.length > 0 && (
              <div className="p-4 bg-[#121a2a] border border-[#243147] rounded-sm">
                <div className="text-xs font-semibold text-slate-200 mb-2">
                  В вашем избранном ({savedItemsLabels.length}) — будут приложены к ТЗ:
                </div>
                <ul className="space-y-1 text-xs text-slate-400">
                  {savedItemsLabels.map((label) => (
                    <li key={label} className="flex items-start gap-2">
                      <span className="text-[#f0a01c] shrink-0">—</span>
                      <span>{label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right column: Flat terminal form */}
          <form
            onSubmit={handleSubmit}
            className="p-5 sm:p-6 bg-[#121a2a] border border-[#243147] rounded-sm space-y-4"
            noValidate
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#243147]">
              <span className="text-xs font-semibold text-slate-200">
                Параметры технического задания
              </span>
              {draft.updatedAt && (
                <span className="text-[11px] font-mono-tabular text-slate-400">
                  Черновик сохранён · {draft.updatedAt}
                </span>
              )}
            </div>

            <div>
              <label
                htmlFor="ibs-selected-item"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Выбор терминала или ниши
              </label>
              <select
                id="ibs-selected-item"
                value={draft.selectedItem}
                onChange={(e) => onUpdateDraft({ selectedItem: e.target.value })}
                className="w-full min-h-[44px] px-3 py-2 text-sm text-slate-100 bg-[#0b111d] border border-[#243147] rounded-sm focus:border-[#f0a01c] outline-none"
              >
                {ALL_REQUEST_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="ibs-task-format"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Формат задачи
                </label>
                <select
                  id="ibs-task-format"
                  value={draft.taskFormat}
                  onChange={(e) => onUpdateDraft({ taskFormat: e.target.value as TaskFormat })}
                  className="w-full min-h-[44px] px-3 py-2 text-sm text-slate-100 bg-[#0b111d] border border-[#243147] rounded-sm focus:border-[#f0a01c] outline-none"
                >
                  {TASK_FORMATS.map((fmt) => (
                    <option key={fmt} value={fmt}>
                      {fmt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ibs-currency"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Валюта расчётов
                </label>
                <select
                  id="ibs-currency"
                  value={draft.currency}
                  onChange={(e) => onUpdateDraft({ currency: e.target.value as CurrencyCode })}
                  className="w-full min-h-[44px] px-3 py-2 text-sm text-slate-100 bg-[#0b111d] border border-[#243147] rounded-sm focus:border-[#f0a01c] outline-none font-mono-tabular"
                >
                  {CURRENCY_OPTIONS.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="ibs-channel"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Текстовый канал ответа
                </label>
                <select
                  id="ibs-channel"
                  value={draft.channel}
                  onChange={(e) => onUpdateDraft({ channel: e.target.value as ContactChannel })}
                  className="w-full min-h-[44px] px-3 py-2 text-sm text-slate-100 bg-[#0b111d] border border-[#243147] rounded-sm focus:border-[#f0a01c] outline-none"
                >
                  {CHANNELS.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ibs-contact"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  {draft.channel === 'Email' ? 'Ваш email *' : 'Никнейм или контакт *'}
                </label>
                <input
                  id="ibs-contact"
                  type={draft.channel === 'Email' ? 'email' : 'text'}
                  value={draft.contact}
                  onChange={(e) => {
                    onUpdateDraft({ contact: e.target.value });
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder={draft.channel === 'Email' ? 'name@company.com' : '@username'}
                  className="w-full min-h-[44px] px-3 py-2 text-sm text-slate-100 bg-[#0b111d] border border-[#243147] rounded-sm placeholder:text-slate-500 focus:border-[#f0a01c] outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="ibs-company"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Имя или компания (необязательно)
              </label>
              <input
                id="ibs-company"
                type="text"
                value={draft.nameOrCompany}
                onChange={(e) => onUpdateDraft({ nameOrCompany: e.target.value })}
                placeholder="Например: отдел закупок, студия, юридическая практика"
                className="w-full min-h-[44px] px-3 py-2 text-sm text-slate-100 bg-[#0b111d] border border-[#243147] rounded-sm placeholder:text-slate-500 focus:border-[#f0a01c] outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="ibs-description"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Описание задачи, входных данных и нужного отчёта *
              </label>
              <textarea
                id="ibs-description"
                rows={4}
                value={draft.description}
                onChange={(e) => {
                  onUpdateDraft({ description: e.target.value });
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Какие показатели нужно считать, какие сценарии сравнивать и в каком формате нужен результат (PDF / CSV)?"
                className="w-full px-3 py-2.5 text-sm text-slate-100 bg-[#0b111d] border border-[#243147] rounded-sm placeholder:text-slate-500 focus:border-[#f0a01c] outline-none resize-y"
                required
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="px-3 py-2.5 text-xs text-amber-200 bg-amber-950/50 border border-amber-700/70 rounded-sm"
              >
                {errorMsg}
              </div>
            )}

            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                disabled={isGenerating}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 text-sm font-semibold text-[#0b111d] bg-[#f0a01c] hover:bg-[#f5b03d] disabled:opacity-60 rounded-sm transition-colors duration-150 cursor-pointer whitespace-nowrap"
              >
                {isGenerating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {isGenerating ? 'Генерация PDF...' : 'Сформировать ТЗ'}
              </button>

              <button
                type="button"
                onClick={() => handleCopy()}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 text-sm font-medium text-slate-200 border border-[#243147] hover:border-[#354764] hover:text-white rounded-sm transition-colors duration-150 cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-4 h-4 text-[#28b47e]" /> : <Copy className="w-4 h-4" />}
                {copied ? 'ТЗ скопировано' : 'Скопировать ТЗ'}
              </button>

              <button
                type="button"
                onClick={() => {
                  onResetDraft();
                  setGenerated(null);
                  setErrorMsg(null);
                }}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors duration-150 cursor-pointer ml-auto"
                title="Очистить черновик из localStorage"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Сбросить
              </button>
            </div>

            {generated && (
              <div className="mt-4 p-4 bg-[#0b111d] border border-[#28b47e]/70 rounded-sm space-y-3.5 ibs-animate-in">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-[#4fd3a0]">
                    {generated.submitResult.message}
                  </div>
                  <span className="text-[11px] font-mono-tabular text-slate-400">
                    {generated.filename}
                  </span>
                </div>

                {generated.submitResult.mode === 'fallback' && (
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Файл PDF автоматически скачан, а текст ТЗ скопирован в буфер обмена. Прикрепите
                    скачанный PDF при отправке по почте или в Telegram. Для автоматической доставки
                    вложения на сервер нужен endpoint{' '}
                    <code className="font-mono-tabular text-slate-200">VITE_TZ_WEBHOOK_URL</code>.
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 text-xs font-semibold text-[#0b111d] bg-[#f0a01c] hover:bg-[#f5b03d] rounded-sm transition-colors duration-150 whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Написать на почту
                  </a>

                  <a
                    href={IBS_TELEGRAM}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 text-xs font-medium text-slate-100 bg-[#172136] border border-[#354764] hover:border-[#f0a01c] rounded-sm transition-colors duration-150 whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Обсудить задачу
                  </a>

                  <button
                    type="button"
                    onClick={() => downloadPdfBlob(generated.blob, generated.filename)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 text-xs font-medium text-slate-200 border border-[#243147] hover:border-[#354764] rounded-sm transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Скачать PDF снова
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(generated.briefText)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 text-xs font-medium text-slate-200 border border-[#243147] hover:border-[#354764] rounded-sm transition-colors duration-150 cursor-pointer whitespace-nowrap"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#28b47e]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Скопировано' : 'Копировать текст'}
                  </button>
                </div>

                <div className="text-[11px] font-mono-tabular text-slate-400 pt-1 border-t border-[#1c273b] flex flex-wrap items-center gap-x-4 gap-y-1">
                  <a href={`mailto:${IBS_EMAIL}`} className="hover:text-[#f0a01c] transition-colors">
                    Email: {IBS_EMAIL}
                  </a>
                  <a
                    href={IBS_TELEGRAM}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#f0a01c] transition-colors"
                  >
                    Telegram (текстовая переписка)
                  </a>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
