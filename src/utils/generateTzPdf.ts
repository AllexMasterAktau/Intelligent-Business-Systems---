import { IBS_EMAIL, IBS_TELEGRAM } from '../config/contact';
import { CURRENCY_OPTIONS } from '../data/ibsData';
import { MEDIA_REGISTRY } from '../data/media';
import { RequestDraft } from '../types/ibs';

export const IBS_RECIPIENT_EMAIL = IBS_EMAIL;
export const IBS_TELEGRAM_URL = IBS_TELEGRAM;

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function concatUint8Arrays(chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((sum, c) => sum + c.length, 0);
  const result = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  return result;
}

function buildSingleImagePdf(jpegBytes: Uint8Array, widthPx: number, heightPx: number): Blob {
  // A4 dimensions in PDF points (72 DPI): 595.28 x 841.89
  const pageW = 595.28;
  const pageH = 841.89;
  const encoder = new TextEncoder();

  const header = encoder.encode('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const offsets: number[] = [0]; // object 0 unused
  const parts: Uint8Array[] = [header];
  let cursor = header.length;

  const pushObj = (content: Uint8Array[]) => {
    offsets.push(cursor);
    for (const chunk of content) {
      parts.push(chunk);
      cursor += chunk.length;
    }
  };

  // Obj 1: Catalog
  pushObj([encoder.encode('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')]);
  // Obj 2: Pages
  pushObj([encoder.encode('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n')]);
  // Obj 3: Page
  pushObj([
    encoder.encode(
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`,
    ),
  ]);
  // Obj 4: JPEG Image XObject
  pushObj([
    encoder.encode(
      `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${widthPx} /Height ${heightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`,
    ),
    jpegBytes,
    encoder.encode('\nendstream\nendobj\n'),
  ]);
  // Obj 5: Content stream placing image full-page
  const drawStream = `q\n${pageW.toFixed(2)} 0 0 ${pageH.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`;
  pushObj([
    encoder.encode(
      `5 0 obj\n<< /Length ${drawStream.length} >>\nstream\n${drawStream}endstream\nendobj\n`,
    ),
  ]);

  const xrefOffset = cursor;
  const xrefLines = ['xref', `0 ${offsets.length}`, '0000000000 65535 f '];
  for (let i = 1; i < offsets.length; i += 1) {
    xrefLines.push(`${String(offsets[i]).padStart(10, '0')} 00000 n `);
  }
  const trailer =
    `${xrefLines.join('\n')}\n` +
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  parts.push(encoder.encode(trailer));
  const merged = concatUint8Arrays(parts);
  const copy = new Uint8Array(merged.byteLength);
  copy.set(merged);
  return new Blob([copy.buffer as ArrayBuffer], { type: 'application/pdf' });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const result: string[] = [];
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      result.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let line = '';
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        line = candidate;
      } else {
        if (line) result.push(line);
        // Handle extremely long single token
        if (ctx.measureText(word).width > maxWidth) {
          let part = '';
          for (const ch of word) {
            if (ctx.measureText(part + ch).width > maxWidth) {
              if (part) result.push(part);
              part = ch;
            } else {
              part += ch;
            }
          }
          line = part;
        } else {
          line = word;
        }
      }
    }
    if (line) result.push(line);
  }
  return result;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export interface GeneratedTzPdf {
  blob: Blob;
  filename: string;
  docId: string;
  createdAtIso: string;
}

export async function generateTzPdf(
  draft: RequestDraft,
  savedItemsLabels: string[],
): Promise<GeneratedTzPdf> {
  const now = new Date();
  const createdAtIso = now.toISOString();
  const pad = (n: number) => String(n).padStart(2, '0');
  const docId = `IBS-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  const formattedDate = `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const currencyLabel =
    CURRENCY_OPTIONS.find((opt) => opt.code === draft.currency)?.label || draft.currency;

  const W = 1240;
  const H = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable');
  }

  // White print sheet background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // Dark slate terminal header strip
  ctx.fillStyle = '#0b111d';
  ctx.fillRect(0, 0, W, 196);

  // Amber hairline bottom edge on header
  ctx.fillStyle = '#f0a01c';
  ctx.fillRect(0, 196, W, 5);

  // Try loading clean transparent logo
  const logoImg = await loadImage(MEDIA_REGISTRY.logo.clean);
  if (logoImg) {
    const targetH = 92;
    const targetW = (logoImg.width / logoImg.height) * targetH;
    ctx.drawImage(logoImg, 72, 52, Math.min(targetW, 300), targetH);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 42px Manrope, system-ui, sans-serif';
    ctx.fillText('IBS®', 72, 102);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 18px Manrope, system-ui, sans-serif';
    ctx.fillText('INTELLIGENT BUSINESS SYSTEMS', 72, 134);
  }

  // Document meta in header right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f0a01c';
  ctx.font = '600 18px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(docId, W - 72, 82);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '400 19px Manrope, system-ui, sans-serif';
  ctx.fillText(`Сформировано: ${formattedDate}`, W - 72, 118);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 17px Manrope, system-ui, sans-serif';
  ctx.fillText('Local-First · асинхронный формат ТЗ', W - 72, 150);
  ctx.textAlign = 'left';

  // Main title
  let y = 268;
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 38px Manrope, system-ui, sans-serif';
  ctx.fillText('Техническое задание / заявка', 72, y);
  y += 38;
  ctx.fillStyle = '#475569';
  ctx.font = '400 21px Manrope, system-ui, sans-serif';
  ctx.fillText(
    'Предварительная спецификация для расчёта сроков, формул и сметы (без звонков).',
    72,
    y,
  );

  // Structured parameter table
  y += 46;
  const rows: Array<[string, string]> = [
    ['Направление / решение', draft.selectedItem || 'Не выбрано'],
    ['Формат задачи', draft.taskFormat],
    ['Валюта расчётов', currencyLabel],
    ['Канал для ответа', draft.channel],
    ['Контакт заказчика', draft.contact.trim() || 'Не указан'],
    ['Имя / компания', draft.nameOrCompany.trim() || 'Не указано'],
  ];

  const col1W = 360;
  const tableX = 72;
  const tableW = W - 144;
  const rowH = 56;

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;

  rows.forEach(([label, value], idx) => {
    const ry = y + idx * rowH;
    ctx.fillStyle = idx % 2 === 0 ? '#f8fafc' : '#ffffff';
    ctx.fillRect(tableX, ry, tableW, rowH);
    ctx.strokeRect(tableX, ry, tableW, rowH);

    ctx.fillStyle = '#475569';
    ctx.font = '600 19px Manrope, system-ui, sans-serif';
    ctx.fillText(label, tableX + 20, ry + 35);

    ctx.fillStyle = idx === 2 ? '#0b111d' : '#0f172a';
    ctx.font =
      idx === 2
        ? '700 20px "IBM Plex Mono", ui-monospace, monospace'
        : '500 20px Manrope, system-ui, sans-serif';

    const maxValW = tableW - col1W - 36;
    const truncated = wrapText(ctx, value, maxValW)[0] || value;
    ctx.fillText(truncated, tableX + col1W, ry + 35);
  });

  y += rows.length * rowH + 54;

  // Task description block
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 24px Manrope, system-ui, sans-serif';
  ctx.fillText('Описание задачи и целевых метрик', 72, y);
  y += 22;

  ctx.font = '400 21px Manrope, system-ui, sans-serif';
  const descLines = wrapText(
    ctx,
    draft.description.trim() || 'Описание будет уточнено в ответном текстовом сообщении.',
    tableW - 44,
  ).slice(0, 18);
  const descBoxH = Math.max(210, descLines.length * 34 + 44);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(tableX, y, tableW, descBoxH);
  ctx.strokeStyle = '#cbd5e1';
  ctx.strokeRect(tableX, y, tableW, descBoxH);

  ctx.fillStyle = '#1e293b';
  let ty = y + 40;
  for (const line of descLines) {
    ctx.fillText(line, tableX + 22, ty);
    ty += 34;
  }

  y += descBoxH + 46;

  // Saved bookmarks block if present
  if (savedItemsLabels.length > 0 && y < 1380) {
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 23px Manrope, system-ui, sans-serif';
    ctx.fillText(`Отмечено в избранном (${savedItemsLabels.length})`, 72, y);
    y += 30;
    ctx.font = '400 19px Manrope, system-ui, sans-serif';
    ctx.fillStyle = '#334155';
    const maxItems = Math.min(savedItemsLabels.length, 6);
    for (let i = 0; i < maxItems; i += 1) {
      const text = wrapText(ctx, `— ${savedItemsLabels[i]}`, tableW - 24)[0] || '';
      ctx.fillText(text, 76, y);
      y += 30;
    }
    if (savedItemsLabels.length > maxItems) {
      ctx.fillStyle = '#64748b';
      ctx.fillText(`...и ещё ${savedItemsLabels.length - maxItems} поз.`, 76, y);
      y += 30;
    }
  }

  // Delivery contacts box near bottom
  const boxY = 1480;
  ctx.fillStyle = '#0b111d';
  ctx.fillRect(tableX, boxY, tableW, 148);
  ctx.fillStyle = '#f0a01c';
  ctx.fillRect(tableX, boxY, 6, 148);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 21px Manrope, system-ui, sans-serif';
  ctx.fillText('Каналы асинхронной отправки ТЗ (вложение PDF)', tableX + 28, boxY + 44);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '500 20px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(`Email:    ${IBS_RECIPIENT_EMAIL}`, tableX + 28, boxY + 86);
  ctx.fillText(`Telegram: ${IBS_TELEGRAM_URL}`, tableX + 28, boxY + 120);

  // Footer
  ctx.strokeStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(72, 1678);
  ctx.lineTo(W - 72, 1678);
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = '400 17px Manrope, system-ui, sans-serif';
  ctx.fillText(
    `Intelligent Business Systems® · Валюта модели: ${currencyLabel} · Документ сформирован локально в браузере`,
    72,
    1712,
  );

  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.9);
  const jpegBytes = dataUrlToUint8Array(jpegDataUrl);
  const blob = buildSingleImagePdf(jpegBytes, W, H);
  const filename = `${docId}_IBS_TZ_${draft.currency}.pdf`;

  return { blob, filename, docId, createdAtIso };
}

export function downloadPdfBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
