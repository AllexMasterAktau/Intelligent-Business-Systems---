export type TerminalMediaKey =
  | 'ibs-process-audit'
  | 'ibs-cosmetics-direct'
  | 'ibs-revenue-strategy'
  | 'ibs-crisis-strategy'
  | 'ipds-terminal';

export type IndustryPreviewKey =
  | 'Недвижимость'
  | 'Ивент-индустрия'
  | 'Юристы'
  | 'Бьюти-сектор'
  | 'Грузчики и логистика';

export interface LogoMediaEntry {
  /** Основной очищенный PNG с прозрачным фоном (вырезан из исходника) */
  clean: string;
  /** Компактный прозрачный знак (полигональный мозг + IBS) для узких слотов и модалок */
  mark: string;
  /** Исходный прикреплённый файл в студии (используется с CSS-маской при резервном рендере) */
  rawSource: string;
  /** Локальный резервный SVG-файл знака */
  vectorAsset: string;
  alt: string;
}

export interface TerminalMediaEntry {
  /** Основной прикреплённый скриншот */
  primary: string;
  /** Альтернативный локальный слот */
  localSlot: string;
  /** Описание изображения для alt и доступности */
  alt: string;
  /** Короткое название для стилизованного SVG/Canvas-экрана при отсутствии файла */
  label: string;
  /** Акцентный цвет для резервной схемы терминала */
  accentHex: string;
}

export const MEDIA_REGISTRY: {
  logo: LogoMediaEntry;
  terminals: Record<TerminalMediaKey, TerminalMediaEntry>;
  industries: Record<IndustryPreviewKey, TerminalMediaEntry>;
  solutionPreviews: Record<string, TerminalMediaEntry>;
} = {
  logo: {
    clean: '/assets/ibs-logo-clean.png',
    mark: '/assets/ibs-mark-clean.png',
    rawSource: '/assets/aistudio/_______________________________________51780dc5.png',
    vectorAsset: '/assets/ibs-logo.svg',
    alt: 'Intelligent Business Systems® (IBS) — логотип',
  },
  terminals: {
    'ibs-process-audit': {
      primary: '/assets/aistudio/2_b6a227be.jpeg',
      localSlot: './assets/terminal-1.png',
      alt: 'Интерфейс терминала IBS Process Audit: карта бизнес-процесса, узкие места, реестр выявленных потерь и потенциал экономии',
      label: 'IBS Process Audit',
      accentHex: '#3b82f6',
    },
    'ibs-cosmetics-direct': {
      primary: '/assets/aistudio/3_103a2719.jpeg',
      localSlot: './assets/terminal-2.png',
      alt: 'Интерфейс терминала IBS Cosmetics Direct: сравнение цен фабрики и дистрибьютора, расчёт доставки, таможни и валовой маржинальности',
      label: 'IBS Cosmetics Direct',
      accentHex: '#f0a01c',
    },
    'ibs-revenue-strategy': {
      primary: '/assets/aistudio/4_3226fa18.jpeg',
      localSlot: './assets/terminal-3.png',
      alt: 'Интерфейс терминала IBS Revenue Strategy: графики сценарного анализа What-If, регуляторы ADR и загрузки, матрица Yield-решений и GOPPAR',
      label: 'IBS Revenue Strategy',
      accentHex: '#28b47e',
    },
    'ibs-crisis-strategy': {
      primary: '/assets/aistudio/5_9ae6278a.jpeg',
      localSlot: './assets/terminal-4.png',
      alt: 'Интерфейс терминала IBS Crisis Strategy: симулятор загрузки в низкий сезон, точка безубыточности, сокращение OPEX и карта производства La Sultane de Saba',
      label: 'IBS Crisis Strategy',
      accentHex: '#28b47e',
    },
    'ipds-terminal': {
      primary: '/assets/aistudio/6_2c94e18f.jpeg',
      localSlot: './assets/terminal-5.png',
      alt: 'Интерфейс IPDS Терминала: показатели NPV, IRR, Payback и CAPEX, ручное редактирование модели, диалог с аналитиком, матрица рисков и PDF-отчёт в один клик',
      label: 'IPDS Терминал',
      accentHex: '#3b82f6',
    },
  },
  industries: {
    Недвижимость: {
      primary: '/assets/aistudio/1_08be5d84.jpeg',
      localSlot: './assets/industry-real-estate.png',
      alt: 'Превью отраслевого терминала IBS для недвижимости: калькулятор ипотеки, ROI, арендных потоков и NPV',
      label: 'IBS Real Estate Analytics',
      accentHex: '#3b82f6',
    },
    'Ивент-индустрия': {
      primary: '/assets/aistudio/2_0de846df.jpeg',
      localSlot: './assets/industry-event.png',
      alt: 'Превью отраслевого терминала IBS для ивент-индустрии: конструктор сметы с резервом и планировщик рассадки гостей',
      label: 'IBS Event & Budget Terminal',
      accentHex: '#f0a01c',
    },
    Юристы: {
      primary: '/assets/aistudio/3_6d678575.jpeg',
      localSlot: './assets/industry-legal.png',
      alt: 'Превью отраслевого терминала IBS для юристов: проверка условий договоров (Redline), калькулятор неустоек и госпошлин',
      label: 'IBS Legal Terminal',
      accentHex: '#28b47e',
    },
    'Бьюти-сектор': {
      primary: '/assets/aistudio/4_7f91f8e4.jpeg',
      localSlot: './assets/industry-beauty.png',
      alt: 'Превью отраслевого терминала IBS для бьюти-сектора: юнит-экономика мастера, кабинета и рентабельность процедур',
      label: 'IBS Beauty Unit Economics',
      accentHex: '#28b47e',
    },
    'Грузчики и логистика': {
      primary: '/assets/aistudio/5_eac67e2f.jpeg',
      localSlot: './assets/industry-logistics.png',
      alt: 'Превью отраслевого терминала IBS для грузоперевозок и логистики: расчёт переезда, такелажа, этажности и маршрута',
      label: 'IBS Moving & Logistics',
      accentHex: '#f0a01c',
    },
  },
  solutionPreviews: {
    // [Недвижимость]
    're-mortgage-roi': {
      primary: '/assets/aistudio/realty-calc_82aef445.jpeg',
      localSlot: './assets/realty-calc.jpg',
      alt: 'Интерфейс IBS Realty Calc: расчёт ипотеки, ROI и экспорт коммерческого предложения в PDF',
      label: 'IBS Realty Calc',
      accentHex: '#3b82f6',
    },
    're-lease-analyzer': {
      primary: '/assets/aistudio/realty-lease_91022fab.jpeg',
      localSlot: './assets/realty-lease.jpg',
      alt: 'Интерфейс IBS Lease Audit: сводка условий аренды, матрица сравнения лотов и выгрузка CSV/PDF',
      label: 'IBS Lease Audit',
      accentHex: '#3b82f6',
    },
    're-smart-brief': {
      primary: '/assets/aistudio/realty-intake_bb9d89be.jpeg',
      localSlot: './assets/realty-intake.jpg',
      alt: 'Интерфейс IBS Client Intake: квалификация клиента, подбор объектов и досье в PDF',
      label: 'IBS Client Intake',
      accentHex: '#3b82f6',
    },

    // [Ивент-индустрия]
    'ev-budget-builder': {
      primary: '/assets/aistudio/event-budget_427626c5.jpeg',
      localSlot: './assets/event-budget.jpg',
      alt: 'Интерфейс IBS Event Estimator: смета мероприятия, резерв 10-15%, этапы оплаты и PDF',
      label: 'IBS Event Estimator',
      accentHex: '#f0a01c',
    },
    'ev-seating-timing': {
      primary: '/assets/aistudio/event-workspace_61d9d14c.jpeg',
      localSlot: './assets/event-workspace.jpg',
      alt: 'Интерфейс IBS Event Workspace: карта столов, аллергии, детское меню и поминутный тайминг',
      label: 'IBS Event Workspace',
      accentHex: '#f0a01c',
    },
    'ev-concept-detector': {
      primary: '/assets/aistudio/event-audit_36a61207.jpeg',
      localSlot: './assets/event-audit.jpg',
      alt: 'Интерфейс IBS Event Concept & Audit: выявление скрытых доплат подрядчиков и мудборд-бриф',
      label: 'IBS Event Concept & Audit',
      accentHex: '#f0a01c',
    },

    // [Юристы]
    'law-playbook-redline': {
      primary: '/assets/aistudio/legal-playbook_798774df.jpeg',
      localSlot: './assets/legal-playbook.jpg',
      alt: 'Интерфейс IBS Legal Playbook: проверка договора, redline-правки и обезличивание ПДн',
      label: 'IBS Legal Playbook',
      accentHex: '#28b47e',
    },
    'law-plain-translator': {
      primary: '/assets/aistudio/legal-translator_e0f4d63b.jpeg',
      localSlot: './assets/legal-translator.jpg',
      alt: 'Интерфейс IBS Legal Translator: записка для клиента в 5 пунктах, риски, дедлайны и план',
      label: 'IBS Legal Translator',
      accentHex: '#28b47e',
    },
    'law-penalty-calculator': {
      primary: '/assets/aistudio/legal-calc_5bb2d894.jpeg',
      localSlot: './assets/legal-calc.jpg',
      alt: 'Интерфейс IBS Litigation Calc: сравнение суд vs мировое соглашение и расчётный лист PDF',
      label: 'IBS Litigation Calc',
      accentHex: '#28b47e',
    },
    'law-intake': {
      primary: '/assets/aistudio/legal-intake_78261189.jpeg',
      localSlot: './assets/legal-intake.jpg',
      alt: 'Интерфейс IBS Legal Intake: хронология спора, чек-лист документов и досье к консультации',
      label: 'IBS Legal Intake',
      accentHex: '#28b47e',
    },

    // [Бьюти-сектор]
    'beauty-unit-econ': {
      primary: '/assets/aistudio/4_7f91f8e4.jpeg',
      localSlot: './assets/beauty-unit-economics.jpg',
      alt: 'Превью отраслевого терминала IBS для бьюти-сектора: юнит-экономика мастера, кабинета и рентабельность процедур',
      label: 'IBS Beauty Unit Economics',
      accentHex: '#28b47e',
    },
    'beauty-procedure-cost': {
      primary: '/assets/aistudio/Gemini_Generated_Image_08ca1ee537f67a1f_75c7eb56.jpeg',
      localSlot: './assets/beauty-cost-booking.jpg',
      alt: 'Интерфейс калькулятора себестоимости процедур, техкарты материалов и сетки записи IBS',
      label: 'IBS Beauty Cost & Booking Terminal',
      accentHex: '#28b47e',
    },

    // [Грузчики и логистика]
    'log-moving-rigging': {
      primary: '/assets/aistudio/movers-calc_18ff95d8.jpeg',
      localSlot: './assets/movers-calc.jpg',
      alt: 'Интерфейс IBS Workforce Calc: расчёт бригады, этажности, такелажа и сметы в PDF',
      label: 'IBS Workforce Calc',
      accentHex: '#f0a01c',
    },
    'log-route-dispatch': {
      primary: '/assets/aistudio/logistics-calc_5c9fc262.jpeg',
      localSlot: './assets/logistics-calc.jpg',
      alt: 'Интерфейс IBS Logistics Calc: расчёт дистанции, транспорта, доплат и маршрутного листа',
      label: 'IBS Logistics Calc',
      accentHex: '#f0a01c',
    },

    // [Другие ниши]
    'other-auto-detailing': {
      primary: '/assets/aistudio/other-detailing_52dbebcc.jpeg',
      localSlot: './assets/other-detailing.jpg',
      alt: 'Интерфейс IBS Detail & Auto Calc: заказ-наряд, нормо-часы, химия, класс кузова и PDF',
      label: 'IBS Detail & Auto Calc',
      accentHex: '#f0a01c',
    },
    'other-renovation': {
      primary: '/assets/aistudio/other-renovation_81374d5a.jpeg',
      localSlot: './assets/other-renovation.jpg',
      alt: 'Интерфейс IBS Build Calc: покомнатные площади, материалы, запас на подрезку и график оплат',
      label: 'IBS Build Calc',
      accentHex: '#3b82f6',
    },
    'other-catering': {
      primary: '/assets/aistudio/other-catering_9b6784a0.jpeg',
      localSlot: './assets/other-catering.jpg',
      alt: 'Интерфейс IBS Catering Calc: выход блюд и напитков, посуда, текстиль, персонал и доставка',
      label: 'IBS Catering Calc',
      accentHex: '#f0a01c',
    },
    'other-tutoring': {
      primary: '/assets/aistudio/other-tutoring_f142a9cb.jpeg',
      localSlot: './assets/other-tutoring.jpg',
      alt: 'Интерфейс IBS Tutor & Course Calc: абонементы, загрузка расписания, себестоимость групп и доход',
      label: 'IBS Tutor & Course Calc',
      accentHex: '#3b82f6',
    },
    'other-field-service': {
      primary: '/assets/aistudio/other-sla_dcf3c116.jpeg',
      localSlot: './assets/other-sla.jpg',
      alt: 'Интерфейс IBS Service SLA Calc: расчёт тарифа по SLA, объектам, выездам и резерву узлов',
      label: 'IBS Service SLA Calc',
      accentHex: '#28b47e',
    },
    'other-short-rental': {
      primary: '/assets/aistudio/other-rent_9650433a.jpeg',
      localSlot: './assets/other-rent.jpg',
      alt: 'Интерфейс IBS Apart Rent Calc: сезонность, уборка, комиссии площадок, КУ и чистый доход',
      label: 'IBS Apart Rent Calc',
      accentHex: '#3b82f6',
    },
  },
};
