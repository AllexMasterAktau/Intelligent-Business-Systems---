import { IBS_EMAIL, IBS_TELEGRAM } from '../config/contact';
import { RequestDraft } from '../types/ibs';

export interface TzPackagePayload {
  docId: string;
  createdAtIso: string;
  recipientEmail: string;
  telegramUrl: string;
  draft: RequestDraft;
  savedItems: string[];
  briefText: string;
}

export interface SubmitTzPackageArgs {
  payload: TzPackagePayload;
  pdfBlob: Blob;
  filename: string;
}

export interface SubmitTzPackageResult {
  mode: 'webhook' | 'fallback';
  ok: boolean;
  message: string;
}

/**
 * Единый отправщик пакета ТЗ (JSON + PDF).
 * - При наличии VITE_TZ_WEBHOOK_URL отправляет multipart/form-data на серверную функцию/прокси,
 *   которая доставляет письмо на ibsistems@protonmail.com и уведомление в Telegram (без токенов в клиентском коде).
 * - В fallback-режиме (без бэкенда) возвращает сигнал для показа статуса «PDF сформирован» и кнопок mailto / Telegram.
 */
export async function submitTzPackage({
  payload,
  pdfBlob,
  filename,
}: SubmitTzPackageArgs): Promise<SubmitTzPackageResult> {
  const webhookUrl = (import.meta.env.VITE_TZ_WEBHOOK_URL as string | undefined)?.trim();

  if (!webhookUrl) {
    return {
      mode: 'fallback',
      ok: true,
      message: 'PDF сформирован',
    };
  }

  // Allow relative API routes or explicit http(s) endpoints only
  const isSafeUrl =
    webhookUrl.startsWith('/') ||
    webhookUrl.startsWith('https://') ||
    webhookUrl.startsWith('http://');

  if (!isSafeUrl) {
    return {
      mode: 'fallback',
      ok: false,
      message: 'PDF сформирован (некорректный адрес серверного endpoint)',
    };
  }

  try {
    const formData = new FormData();
    formData.append(
      'payload',
      JSON.stringify({
        ...payload,
        recipientEmail: IBS_EMAIL,
        telegramUrl: IBS_TELEGRAM,
      }),
    );
    formData.append('pdf', pdfBlob, filename);

    const response = await fetch(webhookUrl, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      return {
        mode: 'webhook',
        ok: false,
        message: 'PDF сформирован, но сервер доставки вернул ошибку — отправьте файл вручную.',
      };
    }

    return {
      mode: 'webhook',
      ok: true,
      message: 'PDF сформирован и отправлен через серверный обработчик.',
    };
  } catch {
    return {
      mode: 'webhook',
      ok: false,
      message: 'PDF сформирован, но не удалось связаться с серверным обработчиком — отправьте файл вручную.',
    };
  }
}
