import { TerminalMediaKey } from '../data/media';

export type CurrencyCode = 'RUB' | 'KZT' | 'EUR' | 'USD';

export type IndustryCategory =
  | 'Все'
  | 'Недвижимость'
  | 'Ивент-индустрия'
  | 'Юристы'
  | 'Бьюти-сектор'
  | 'Грузчики и логистика'
  | 'Другие ниши';

export type TaskFormat =
  | 'Адаптация готового терминала'
  | 'Разработка под ключ'
  | 'Аудит и расчётная модель'
  | 'Техническое задание и прототип';

export type ContactChannel =
  | 'Email'
  | 'Telegram'
  | 'WhatsApp'
  | 'Другой мессенджер';

export interface ReliabilityItem {
  id: string;
  index: string;
  title: string;
  description: string;
  detail: string;
}

export interface FlagshipTerminal {
  id: TerminalMediaKey;
  index: string;
  name: string;
  subtitle: string;
  categoryLabel: string;
  imageSrc: string;
  fallbackPath: string;
  imageAlt: string;
  summary: string;
  aeo: {
    solves: string;
    audience: string;
    security: string;
    outputs: string;
  };
  metrics: Array<{ label: string; value: string }>;
  modules: string[];
  accentTone: 'blue' | 'amber' | 'emerald';
}

export interface IndustrySolution {
  id: string;
  name: string;
  category: Exclude<IndustryCategory, 'Все'>;
  shortDesc: string;
  formatLabel: string;
  aeo: {
    solves: string;
    audience: string;
    security: string;
    outputs: string;
  };
  modules: string[];
  isSimpleCalculator?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface RequestDraft {
  selectedItem: string;
  taskFormat: TaskFormat;
  currency: CurrencyCode;
  channel: ContactChannel;
  contact: string;
  nameOrCompany: string;
  description: string;
  updatedAt: string | null;
}
