import { CURRENCY_OPTIONS } from '../data/ibsData';
import { CurrencyCode } from '../types/ibs';

export const IBS_EMAIL = 'ibsistems@protonmail.com';
export const IBS_TELEGRAM = 'https://t.me/AllexMaster';

export interface TzTemplateParams {
  name: string;
  category: string;
  currency?: CurrencyCode;
}

export function buildTzTemplate({
  name,
  category,
  currency = 'RUB',
}: TzTemplateParams): string {
  const currencyLabel =
    CURRENCY_OPTIONS.find((opt) => opt.code === currency)?.label || currency;

  return [
    'ЗАПРОС ТЕХНИЧЕСКОГО ЗАДАНИЯ — Intelligent Business Systems®',
    `Получатель: ${IBS_EMAIL}`,
    'Формат коммуникации: только асинхронная текстовая переписка (без звонков)',
    '------------------------------------------------------------',
    `Терминал / решение: ${name}`,
    `Отрасль / категория: ${category}`,
    'Архитектура и формат: Local-First / localStorage / экспорт PDF/CSV',
    `Валюта расчётов: ${currencyLabel}`,
    '------------------------------------------------------------',
    'Краткое описание задачи и ожидаемых показателей:',
    '[опишите входные данные, сценарии расчёта и нужный формат выгрузки PDF/CSV]',
  ].join('\n');
}

export function buildTzMailtoHref(
  params: TzTemplateParams & { customBody?: string },
): string {
  const subject = `IBS® Запрос ТЗ: ${params.name} (${params.category})`;
  const body = params.customBody ?? buildTzTemplate(params);
  return `mailto:${IBS_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
