import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Calculator, Image, MapPin, Search, Send, Sparkles, X } from 'lucide-react';
import { Lang, WorkItem } from '../data/portfolioData';

interface QuickSearchModalProps {
  open: boolean;
  lang: Lang;
  works: WorkItem[];
  onClose: () => void;
  onSelectWork: (work: WorkItem) => void;
}

const COPY = {
  hy: {
    placeholder: 'Որոնել աշխատանք, փողոց, տարի կամ տեխնիկա…',
    worksLabel: 'Աշխատանքներ',
    jumpsLabel: 'Արագ անցումներ',
    empty: 'Համապատասխան արդյունք չգտնվեց։',
    hint: 'Esc՝ փակելու համար · Ctrl+K՝ բացելու համար',
  },
  en: {
    placeholder: 'Search artworks, streets, years, or technique…',
    worksLabel: 'Artworks',
    jumpsLabel: 'Quick Jumps',
    empty: 'No matching results found.',
    hint: 'Esc to close · Ctrl+K to open',
  },
  ru: {
    placeholder: 'Поиск по работам, улицам, году или технике…',
    worksLabel: 'Работы',
    jumpsLabel: 'Быстрый переход',
    empty: 'Ничего не найдено.',
    hint: 'Esc — закрыть · Ctrl+K — открыть',
  },
} as const;

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({
  open,
  lang,
  works,
  onClose,
  onSelectWork,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const t = COPY[lang];

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    document.body.classList.add('no-scroll');
    setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('no-scroll');
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const quickLinks = useMemo(
    () => [
      { href: '#map', label: lang === 'hy' ? 'Քաջարանի քարտեզ' : lang === 'ru' ? 'Карта Каджарана' : 'Kajaran Map', Icon: MapPin },
      { href: '#mockup', label: lang === 'hy' ? 'Պատի նախադիտում' : lang === 'ru' ? 'Примерка на стену' : 'Wall Mockup Studio', Icon: Sparkles },
      { href: '#calculator', label: lang === 'hy' ? 'Գների հաշվիչ' : lang === 'ru' ? 'Калькулятор цен' : 'Price Calculator', Icon: Calculator },
      { href: '#discovery-studio', label: lang === 'hy' ? 'Ոճի թեստ և փաթեթներ' : lang === 'ru' ? 'Тест стиля и пакеты' : 'Style Quiz & Packages', Icon: Image },
      { href: '#contact', label: lang === 'hy' ? 'Պատվերի ձև' : lang === 'ru' ? 'Форма заказа' : 'Commission Form', Icon: Send },
    ],
    [lang]
  );

  const matchedWorks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return works.slice(0, 6);
    return works.filter((w) => {
      const d = w[lang];
      const hay = [
        d.title,
        d.shortLabel,
        d.streetLabel,
        d.metaLeft,
        d.specs.join(' '),
        d.story.join(' '),
        w.year,
        w.category,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [works, query, lang]);

  const matchedLinks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quickLinks;
    return quickLinks.filter((l) => l.label.toLowerCase().includes(q));
  }, [quickLinks, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/80 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-[#ecc474]/40 bg-[#0d172a] shadow-2xl overflow-hidden flex flex-col max-h-[78dvh]"
      >
        <div className="shrink-0 flex items-center gap-3 px-4 py-3.5 border-b border-[#6fa3e6]/20">
          <Search className="w-4 h-4 text-[#ecc474] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.placeholder}
            className="flex-1 bg-transparent text-sm text-[#f4f2ed] placeholder:text-[#8f9cb5] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full border border-[#6fa3e6]/25 text-[#d6dce8] flex items-center justify-center hover:border-[#d9a13b] hover:text-[#ecc474] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-5">
          {matchedWorks.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-[#8f9cb5] px-2">{t.worksLabel}</p>
              <div className="space-y-1">
                {matchedWorks.map((work) => {
                  const d = work[lang];
                  return (
                    <button
                      key={work.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectWork(work);
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-[#162744] transition-colors group"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#f4f2ed] group-hover:text-[#ecc474] truncate">
                          {d.title}
                        </p>
                        <p className="text-xs text-[#8f9cb5] truncate">
                          {d.metaLeft} · {d.streetLabel}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#7fb0f0] shrink-0 opacity-60 group-hover:opacity-100" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {matchedLinks.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-[#8f9cb5] px-2">{t.jumpsLabel}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {matchedLinks.map(({ href, label, Icon }) => (
                  <a
                    key={href}
                    href={href}
                    onClick={onClose}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-[#6fa3e6]/16 bg-[#080f1e]/70 text-xs font-medium text-[#d6dce8] hover:border-[#d9a13b]/55 hover:text-[#ecc474] transition-colors"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#ecc474] shrink-0" />
                    <span className="truncate">{label}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {matchedWorks.length === 0 && matchedLinks.length === 0 && (
            <p className="py-10 text-center text-sm text-[#8f9cb5]">{t.empty}</p>
          )}
        </div>

        <div className="shrink-0 px-4 py-2.5 border-t border-[#6fa3e6]/16 text-[11px] text-[#8f9cb5] flex items-center justify-between">
          <span>{t.hint}</span>
          <span className="tabular-nums text-[#ecc474]">{matchedWorks.length}</span>
        </div>
      </div>
    </div>
  );
};
