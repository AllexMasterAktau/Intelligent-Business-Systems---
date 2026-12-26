import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { IBS_TELEGRAM } from '../config/contact';
import { BrandLogo } from './BrandLogo';

const NAV_LINKS = [
  { href: '#flagships', label: 'Флагманы' },
  { href: '#industries', label: 'Отрасли' },
  { href: '#reliability', label: 'Надёжность' },
  { href: '#faq', label: 'FAQ' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 ibs-safe-header bg-[#0b111d]/95 backdrop-blur-sm border-b border-[#243147]">
      <div className="max-w-[1220px] mx-auto ibs-safe-px h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark */}
        <a
          href="#top"
          className="inline-flex items-center min-h-[44px] whitespace-nowrap shrink-0 focus-visible:rounded-sm"
          aria-label="Intelligent Business Systems® — на главную"
        >
          <BrandLogo variant="compact" />
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
          aria-label="Основная навигация"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-2 whitespace-nowrap shrink-0 hover:text-white transition-colors duration-150"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary CTA -> Telegram (async text chat) */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={IBS_TELEGRAM}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-xs font-semibold text-[#0b111d] bg-[#f0a01c] hover:bg-[#f5b03d] rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Обсудить задачу
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-slate-200 border border-[#243147] rounded-sm hover:border-[#354764] transition-colors duration-150 cursor-pointer"
            aria-expanded={menuOpen}
            aria-controls="ibs-mobile-nav"
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          id="ibs-mobile-nav"
          aria-label="Мобильная навигация"
          className="md:hidden border-t border-[#243147] bg-[#0f1626] ibs-safe-px py-3 ibs-animate-in"
        >
          <div className="pb-3 mb-2 border-b border-[#1c273b]">
            <BrandLogo variant="full" />
          </div>
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center min-h-[44px] px-2 text-sm font-medium text-slate-200 hover:text-[#f0a01c] transition-colors duration-150"
              >
                {link.label}
              </a>
            ))}
            <a
              href={IBS_TELEGRAM}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="mt-2 flex items-center justify-center min-h-[44px] px-4 text-sm font-semibold text-[#0b111d] bg-[#f0a01c] hover:bg-[#f5b03d] rounded-sm transition-colors duration-150"
            >
              Обсудить задачу
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
