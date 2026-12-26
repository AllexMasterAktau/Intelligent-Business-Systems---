import { ArrowRight, Bookmark, ChevronDown, Maximize2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FlagshipModal } from './components/FlagshipModal';
import { Header } from './components/Header';
import { BrandLogo } from './components/BrandLogo';
import { IndustryModal } from './components/IndustryModal';
import { IndustryPreview } from './components/IndustryPreview';
import { RequestFormSection } from './components/RequestFormSection';
import { RequestModal, RequestModalContext } from './components/RequestModal';
import { TerminalPreview } from './components/TerminalPreview';
import { buildTzMailtoHref, IBS_EMAIL, IBS_TELEGRAM } from './config/contact';
import {
  CURRENCY_OPTIONS,
  FAQ_ITEMS,
  FLAGSHIP_TERMINALS,
  INDUSTRY_CATEGORIES,
  INDUSTRY_SOLUTIONS,
  RELIABILITY_ITEMS,
} from './data/ibsData';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  CurrencyCode,
  FlagshipTerminal,
  IndustryCategory,
  IndustrySolution,
  RequestDraft,
} from './types/ibs';

const INITIAL_DRAFT: RequestDraft = {
  selectedItem: `Флагман: ${FLAGSHIP_TERMINALS[0].name}`,
  taskFormat: 'Адаптация готового терминала',
  currency: 'RUB',
  channel: 'Email',
  contact: '',
  nameOrCompany: '',
  description: '',
  updatedAt: null,
};

function formatTimeNow(): string {
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());
  } catch {
    return '';
  }
}

export default function App() {
  const [selectedCategory, setSelectedCategory] = useLocalStorage<IndustryCategory>(
    'ibs_industry_filter_v1',
    'Все',
  );
  const [onlySaved, setOnlySaved] = useLocalStorage<boolean>('ibs_only_saved_v1', false);
  const [savedIds, setSavedIds] = useLocalStorage<string[]>('ibs_saved_ids_v1', []);
  const [currency, setCurrency] = useLocalStorage<CurrencyCode>('ibs_currency_v1', 'RUB');
  const [draft, setDraft] = useLocalStorage<RequestDraft>('ibs_request_draft_v1', INITIAL_DRAFT);

  const [activeFlagship, setActiveFlagship] = useState<FlagshipTerminal | null>(null);
  const [activeIndustry, setActiveIndustry] = useState<IndustrySolution | null>(null);
  const [requestContext, setRequestContext] = useState<RequestModalContext | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const updateDraft = (patch: Partial<RequestDraft>) => {
    setDraft((prev) => ({
      ...prev,
      ...patch,
      updatedAt: formatTimeNow(),
    }));
  };

  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    setCurrency(nextCurrency);
    updateDraft({ currency: nextCurrency });
  };

  const resetDraft = () => {
    setDraft({
      ...INITIAL_DRAFT,
      currency,
      updatedAt: null,
    });
  };

  const openRequestModal = (ctx: RequestModalContext) => {
    setActiveFlagship(null);
    setActiveIndustry(null);
    updateDraft({ selectedItem: ctx.prefillOption, currency });
    setRequestContext(ctx);
  };

  const scrollToContact = (prefillItem?: string) => {
    if (prefillItem) {
      updateDraft({ selectedItem: prefillItem });
    }
    setActiveFlagship(null);
    setActiveIndustry(null);
    setRequestContext(null);
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredSolutions = useMemo(() => {
    return INDUSTRY_SOLUTIONS.filter((item) => {
      const categoryMatch = selectedCategory === 'Все' || item.category === selectedCategory;
      const savedMatch = !onlySaved || savedIds.includes(item.id);
      return categoryMatch && savedMatch;
    });
  }, [selectedCategory, onlySaved, savedIds]);

  const savedItemsLabels = useMemo(() => {
    const flagships = FLAGSHIP_TERMINALS.filter((t) => savedIds.includes(t.id)).map(
      (t) => t.name,
    );
    const industries = INDUSTRY_SOLUTIONS.filter((s) => savedIds.includes(s.id)).map(
      (s) => `${s.category}: ${s.name}`,
    );
    return [...flagships, ...industries];
  }, [savedIds]);

  return (
    <div id="top" className="min-h-screen bg-[#0b111d] text-slate-100 flex flex-col">
      <Header />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="pt-14 pb-12 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20">
          <div className="max-w-[1220px] mx-auto ibs-safe-px">
            <div className="max-w-[880px] mx-auto text-center">
              <p className="text-xs sm:text-[13px] font-medium text-slate-400 mb-4 tracking-wide">
                Intelligent Business Systems®
                <span className="mx-2 text-slate-600" aria-hidden="true">
                  ·
                </span>
                Дистанционный формат
                <span className="mx-2 text-slate-600" aria-hidden="true">
                  ·
                </span>
                Асинхронная работа без звонков
              </p>

              <h1 className="ibs-h1 font-bold text-white">
                Аналитические терминалы и Local-First приложения для бизнеса
              </h1>

              <p className="ibs-lead mt-5 text-slate-300 max-w-[700px] mx-auto">
                10+ лет практики в аналитике, обработке транзакций и управлении операционными
                рисками. Полный контроль данных на стороне браузера, прозрачная математика и
                экспорт готовых отчётов в PDF и CSV.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                <a
                  href="#flagships"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 text-sm font-semibold text-[#0b111d] bg-[#f0a01c] hover:bg-[#f5b03d] rounded-sm transition-colors duration-150 whitespace-nowrap"
                >
                  Смотреть разработки
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href={IBS_TELEGRAM}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center min-h-[48px] px-7 text-sm font-semibold text-slate-100 bg-transparent border border-[#354764] hover:border-[#f0a01c] hover:text-white rounded-sm transition-colors duration-150 whitespace-nowrap"
                >
                  Обсудить задачу
                </a>
              </div>
            </div>

            {/* Quiet full-width proof strip below Hero */}
            <div className="mt-14 pt-6 border-t border-[#243147] grid grid-cols-2 lg:grid-cols-4 gap-y-5 gap-x-6 text-left">
              <div>
                <div className="text-xl sm:text-2xl font-semibold font-mono-tabular text-white">
                  10+ лет
                </div>
                <div className="mt-1 text-xs text-slate-400">
                  практики в аналитике и управлении рисками
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-semibold font-mono-tabular text-white">
                  5 терминалов
                </div>
                <div className="mt-1 text-xs text-slate-400">
                  готовых флагманских систем с PDF и CSV
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-semibold font-mono-tabular text-white">
                  20 решений
                </div>
                <div className="mt-1 text-xs text-slate-400">
                  отраслевых калькуляторов и анализаторов
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-semibold font-mono-tabular text-white">
                  Local-First
                </div>
                <div className="mt-1 text-xs text-slate-400">
                  хранение настроек и черновиков в браузере
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RELIABILITY SECTION */}
        <section
          id="reliability"
          className="py-12 sm:py-16 border-t border-[#243147]"
          aria-labelledby="reliability-heading"
        >
          <div className="max-w-[1220px] mx-auto ibs-safe-px">
            <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 id="reliability-heading" className="ibs-h2 font-semibold text-white">
                  Надёжность и подход IBS
                </h2>
                <p className="mt-1.5 text-sm text-slate-400">
                  Три принципа, на которых построены все расчётные терминалы и отраслевые решения.
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <span>Валюта моделей:</span>
                <div className="inline-flex border border-[#243147] rounded-sm overflow-hidden">
                  {CURRENCY_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => handleCurrencyChange(opt.code)}
                      className={`min-h-[36px] px-2.5 text-[11px] font-mono-tabular font-medium transition-colors duration-150 cursor-pointer ${
                        currency === opt.code
                          ? 'bg-[#1b273d] text-[#f0a01c]'
                          : 'bg-[#0b111d] text-slate-400 hover:text-slate-200'
                      }`}
                      aria-pressed={currency === opt.code}
                    >
                      {opt.code}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="ibs-dual-grid ibs-dual-grid-3">
              {RELIABILITY_ITEMS.map((item) => (
                <article
                  key={item.id}
                  className="p-5 sm:p-6 bg-[#121a2a] border border-[#243147] rounded-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="text-xs font-mono-tabular text-[#f0a01c] mb-2">
                      {item.index}.
                    </div>
                    <h3 className="text-base font-semibold text-white">{item.title}</h3>
                    <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <p className="pt-3 border-t border-[#1c273b] text-xs text-slate-400 leading-relaxed">
                    {item.detail}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FLAGSHIP TERMINALS SHOWCASE */}
        <section
          id="flagships"
          className="py-12 sm:py-16 border-t border-[#243147]"
          aria-labelledby="flagships-heading"
        >
          <div className="max-w-[1220px] mx-auto ibs-safe-px">
            <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 id="flagships-heading" className="ibs-h2 font-semibold text-white">
                  Флагманские аналитические терминалы
                </h2>
                <p className="mt-1.5 text-sm text-slate-400">
                  Нажмите на любой терминал, чтобы открыть увеличенный экран, AEO-разбор и условия
                  адаптации.
                </p>
              </div>
              <span className="text-xs font-mono-tabular text-slate-400">
                5 систем · экспорт PDF / CSV
              </span>
            </div>

            <div className="ibs-dual-grid ibs-dual-grid-3">
              {FLAGSHIP_TERMINALS.map((terminal, idx) => {
                const isSaved = savedIds.includes(terminal.id);
                const spanWide = idx === 0 ? 'lg:col-span-2' : '';

                return (
                  <article
                    key={terminal.id}
                    className={`group bg-[#121a2a] border border-[#243147] hover:border-[#3c5070] rounded-sm flex flex-col transition-colors duration-150 ${spanWide}`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveFlagship(terminal)}
                      className="text-left block w-full cursor-pointer focus-visible:outline-offset-[-2px]"
                      aria-label={`Открыть обзор терминала ${terminal.name}`}
                    >
                      <div className="relative overflow-hidden border-b border-[#243147]">
                        <TerminalPreview
                          terminal={terminal}
                          aspectClass={idx === 0 ? 'aspect-[16/9] lg:aspect-[21/9]' : 'aspect-[16/9]'}
                        />
                        <div className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#0b111d]/90 border border-[#354764] text-[11px] font-medium text-slate-200 rounded-sm opacity-95 group-hover:border-[#f0a01c] transition-colors duration-150">
                          <Maximize2 className="w-3 h-3 text-[#f0a01c]" />
                          Открыть экран
                        </div>
                      </div>
                    </button>

                    <div className="p-5 flex-1 flex flex-col gap-4">
                      <div>
                        <div className="text-xs text-slate-400">
                          <span className="font-mono-tabular text-slate-300">{terminal.index}</span>
                          <span className="mx-2 text-slate-600" aria-hidden="true">
                            ·
                          </span>
                          <span>{terminal.categoryLabel}</span>
                        </div>
                        <h3 className="mt-1.5 text-lg font-semibold text-white leading-snug">
                          {terminal.name}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-slate-300">
                          {terminal.subtitle}
                        </p>
                        <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                          {terminal.summary}
                        </p>
                      </div>

                      <div className="mt-auto pt-4 border-t border-[#1c273b] flex items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                          {terminal.metrics.slice(0, idx === 0 ? 3 : 2).map((m) => (
                            <span key={m.label} className="text-slate-400 whitespace-nowrap">
                              {m.label}:{' '}
                              <strong className="font-mono-tabular font-medium text-slate-100">
                                {m.value}
                              </strong>
                            </span>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleSave(terminal.id)}
                          className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-sm border transition-colors duration-150 shrink-0 cursor-pointer ${
                            isSaved
                              ? 'border-[#f0a01c] text-[#f0a01c] bg-[#f0a01c]/10'
                              : 'border-[#243147] text-slate-400 hover:border-[#354764] hover:text-slate-200'
                          }`}
                          aria-pressed={isSaved}
                          aria-label={
                            isSaved
                              ? `Убрать ${terminal.name} из избранного`
                              : `Добавить ${terminal.name} в избранное`
                          }
                        >
                          <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* INDUSTRY SOLUTIONS CATALOG */}
        <section
          id="industries"
          className="py-12 sm:py-16 border-t border-[#243147]"
          aria-labelledby="industries-heading"
        >
          <div className="max-w-[1220px] mx-auto ibs-safe-px">
            <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 id="industries-heading" className="ibs-h2 font-semibold text-white">
                  Каталог отраслевых решений
                </h2>
                <p className="mt-1.5 text-sm text-slate-400">
                  Специализированные терминалы, анализаторы и простые Local-First калькуляторы по
                  отраслям. Выбранный фильтр и закладки сохраняются в браузере.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOnlySaved((prev) => !prev)}
                className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 text-xs font-medium border rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer ${
                  onlySaved
                    ? 'border-[#f0a01c] bg-[#f0a01c]/10 text-[#f0a01c]'
                    : 'border-[#243147] bg-[#121a2a] text-slate-300 hover:border-[#354764]'
                }`}
                aria-pressed={onlySaved}
              >
                <Bookmark className="w-4 h-4" fill={onlySaved ? 'currentColor' : 'none'} />
                Избранное
                <span className="font-mono-tabular">({savedIds.length})</span>
              </button>
            </div>

            {/* Horizontally scrollable filter chips (320px+ friendly, >=44px touch targets) */}
            <div
              className="ibs-scroll-x pb-2 mb-6"
              role="tablist"
              aria-label="Фильтр по отраслям"
            >
              <div className="inline-flex items-center gap-2 min-w-max">
                {INDUSTRY_CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  const count =
                    category === 'Все'
                      ? INDUSTRY_SOLUTIONS.length
                      : INDUSTRY_SOLUTIONS.filter((s) => s.category === category).length;

                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(category)}
                      className={`inline-flex items-center gap-1.5 min-h-[44px] px-4 text-xs sm:text-[13px] font-medium border rounded-sm transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#f0a01c] border-[#f0a01c] text-[#0b111d] font-semibold'
                          : 'bg-[#121a2a] border-[#243147] text-slate-300 hover:border-[#354764] hover:text-white'
                      }`}
                    >
                      <span>{category}</span>
                      <span
                        className={`font-mono-tabular text-[11px] ${
                          active ? 'text-[#0b111d]/75' : 'text-slate-400'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Results grid or empty state */}
            {filteredSolutions.length === 0 ? (
              <div className="p-8 sm:p-10 bg-[#121a2a] border border-[#243147] rounded-sm text-center space-y-3">
                <p className="text-sm font-medium text-slate-200">
                  В выбранном фильтре пока нет сохранённых позиций.
                </p>
                <p className="text-xs text-slate-400">
                  Снимите фильтр «Избранное» или отметьте интересующие решения закладкой — они
                  автоматически приложатся к заявке на ТЗ.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOnlySaved(false);
                    setSelectedCategory('Все');
                  }}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 text-xs font-semibold text-[#0b111d] bg-[#f0a01c] hover:bg-[#f5b03d] rounded-sm transition-colors duration-150 cursor-pointer"
                >
                  Показать все решения
                </button>
              </div>
            ) : (
              <div className="ibs-dual-grid ibs-dual-grid-2 lg:grid-cols-3">
                {filteredSolutions.map((solution) => {
                  const isSaved = savedIds.includes(solution.id);

                  return (
                    <article
                      key={solution.id}
                      className="group bg-[#121a2a] border border-[#243147] hover:border-[#3c5070] rounded-sm flex flex-col overflow-hidden transition-colors duration-150"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveIndustry(solution)}
                        className="relative text-left block w-full cursor-pointer focus-visible:outline-offset-[-2px] overflow-hidden rounded-t-sm"
                        aria-label={`Открыть предпросмотр: ${solution.name}`}
                      >
                        <IndustryPreview
                          solutionId={solution.id}
                          category={solution.category}
                          solutionName={solution.name}
                          formatLabel={solution.formatLabel}
                          aspectClass="aspect-[16/9]"
                          fit="cover"
                        />
                        {!solution.isSimpleCalculator && (
                          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 px-2 py-1 bg-[#0b111d]/90 border border-[#354764] text-[10px] font-medium text-slate-200 rounded-sm group-hover:border-[#f0a01c] transition-colors duration-150">
                            <Maximize2 className="w-3 h-3 text-[#f0a01c]" />
                            Увеличить
                          </span>
                        )}
                      </button>

                      <div className="p-5 flex-1 flex flex-col gap-4">
                        <div className="flex-1">
                          <div className="text-xs text-slate-400">
                            <span>{solution.category}</span>
                            <span className="mx-2 text-slate-600" aria-hidden="true">
                              ·
                            </span>
                            <span>{solution.formatLabel}</span>
                          </div>

                          <h3 className="mt-2 text-[0.98rem] font-semibold text-white leading-snug">
                            {solution.name}
                          </h3>

                          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                            {solution.shortDesc}
                          </p>
                        </div>

                        <div className="pt-3.5 border-t border-[#1c273b] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <a
                              href={buildTzMailtoHref({
                                name: solution.name,
                                category: solution.category,
                                currency,
                              })}
                              onClick={(event) => {
                                event.preventDefault();
                                openRequestModal({
                                  name: solution.name,
                                  category: solution.category,
                                  prefillOption: `${solution.category}: ${solution.name}`,
                                });
                              }}
                              className="inline-flex items-center justify-center min-h-[44px] px-3.5 text-xs font-semibold text-slate-100 bg-[#172136] border border-[#354764] hover:border-[#f0a01c] rounded-sm transition-colors duration-150 whitespace-nowrap cursor-pointer"
                            >
                              Запросить ТЗ
                            </a>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleSave(solution.id)}
                            className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-sm border transition-colors duration-150 shrink-0 cursor-pointer ${
                              isSaved
                                ? 'border-[#f0a01c] text-[#f0a01c] bg-[#f0a01c]/10'
                                : 'border-[#243147] text-slate-400 hover:border-[#354764] hover:text-slate-200'
                            }`}
                            aria-pressed={isSaved}
                            aria-label={
                              isSaved
                                ? `Убрать ${solution.name} из избранного`
                                : `Сохранить ${solution.name} в избранное`
                            }
                          >
                            <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* FAQ ACCORDION */}
        <section
          id="faq"
          className="py-12 sm:py-16 border-t border-[#243147]"
          aria-labelledby="faq-heading"
        >
          <div className="max-w-[920px] mx-auto ibs-safe-px">
            <div className="mb-8">
              <h2 id="faq-heading" className="ibs-h2 font-semibold text-white">
                Частые вопросы
              </h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Короткие ответы о безопасности данных, форматах отчётов и асинхронном процессе.
              </p>
            </div>

            <div className="border-t border-[#243147]">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id} className="border-b border-[#243147]">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      className="w-full min-h-[56px] py-4 flex items-center justify-between gap-4 text-left hover:text-white transition-colors duration-150 cursor-pointer"
                      aria-expanded={isOpen}
                      aria-controls={`panel-${item.id}`}
                    >
                      <span className="text-sm sm:text-base font-medium text-slate-100">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-[#f0a01c]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div
                        id={`panel-${item.id}`}
                        className="pb-5 pr-8 text-sm text-slate-400 leading-relaxed ibs-animate-in"
                      >
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ASYNC REQUEST FORM */}
        <RequestFormSection
          draft={draft}
          onUpdateDraft={updateDraft}
          onResetDraft={resetDraft}
          savedItemsLabels={savedItemsLabels}
        />
      </main>

      {/* QUIET FOOTER */}
      <footer className="border-t border-[#243147] bg-[#090e18] ibs-safe-footer pt-10">
        <div className="max-w-[1220px] mx-auto ibs-safe-px">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[#1c273b]">
            <div className="space-y-2.5">
              <BrandLogo variant="full" />
              <p className="text-xs text-slate-400 max-w-[44ch]">
                Intelligent Business Systems® — аналитические терминалы и Local-First веб-системы
                для бизнеса. Дистанционный формат, мультивалютность ({currency}), текстовая
                коммуникация.
              </p>
            </div>

            <nav
              className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-400"
              aria-label="Навигация в подвале"
            >
              <a href="#flagships" className="py-2 hover:text-white transition-colors duration-150">
                Флагманы
              </a>
              <a href="#industries" className="py-2 hover:text-white transition-colors duration-150">
                Отрасли
              </a>
              <a href="#reliability" className="py-2 hover:text-white transition-colors duration-150">
                Надёжность
              </a>
              <a href="#faq" className="py-2 hover:text-white transition-colors duration-150">
                FAQ
              </a>
              <a href="#contact" className="py-2 hover:text-white transition-colors duration-150">
                Заявка на ТЗ
              </a>
            </nav>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
            <span>© {new Date().getFullYear()} Intelligent Business Systems®</span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <a
                href={`mailto:${IBS_EMAIL}`}
                className="font-mono-tabular text-slate-300 hover:text-[#f0a01c] transition-colors duration-150"
              >
                {IBS_EMAIL}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={IBS_TELEGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-[#f0a01c] transition-colors duration-150"
              >
                Telegram
              </a>
              <span aria-hidden="true">·</span>
              <span>Local-First · PDF / CSV · текстовая переписка</span>
            </div>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      <FlagshipModal
        terminal={activeFlagship}
        currency={currency}
        isSaved={activeFlagship ? savedIds.includes(activeFlagship.id) : false}
        onToggleSave={toggleSave}
        onClose={() => setActiveFlagship(null)}
        onOrderSimilar={(terminal) =>
          openRequestModal({
            name: terminal.name,
            category: terminal.categoryLabel,
            prefillOption: `Флагман: ${terminal.name}`,
          })
        }
      />

      <IndustryModal
        solution={activeIndustry}
        currency={currency}
        isSaved={activeIndustry ? savedIds.includes(activeIndustry.id) : false}
        onToggleSave={toggleSave}
        onClose={() => setActiveIndustry(null)}
        onRequestSpec={(solution) =>
          openRequestModal({
            name: solution.name,
            category: solution.category,
            prefillOption: `${solution.category}: ${solution.name}`,
          })
        }
      />

      <RequestModal
        context={requestContext}
        currency={currency}
        onClose={() => setRequestContext(null)}
        onSaveDraft={updateDraft}
        onGoToFullForm={(prefillOption) => scrollToContact(prefillOption)}
      />
    </div>
  );
}
