import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  Check,
  Cookie,
  Layers,
  Palette,
  SlidersHorizontal,
  Sparkles,
  User,
  Wand2,
  X,
} from 'lucide-react';
import { Lang } from '../data/portfolioData';
import { Currency } from '../lib/currency';

export type GuideModalKind = 'about' | 'techniques' | 'wallPrep' | 'photoGuide' | 'wizard' | 'prefs' | null;

export interface ToastItem {
  id: number;
  text: string;
}

export function emitToast(text: string) {
  window.dispatchEvent(new CustomEvent('ra-toast', { detail: text }));
}

export function openGuideModal(kind: Exclude<GuideModalKind, null>) {
  window.dispatchEvent(new CustomEvent('ra-open-guide', { detail: kind }));
}

const SECTION_DOTS = [
  { id: 'top', hy: 'Սկիզբ', en: 'Top', ru: 'Начало' },
  { id: 'works', hy: 'Նկարներ', en: 'Gallery', ru: 'Работы' },
  { id: 'map', hy: 'Քարտեզ', en: 'Map', ru: 'Карта' },
  { id: 'mockup', hy: 'Փորձարկում', en: 'Mockup', ru: 'Примерка' },
  { id: 'calculator', hy: 'Գներ', en: 'Pricing', ru: 'Цены' },
  { id: 'client-hub', hy: 'Վճարում', en: 'Payments', ru: 'Оплата' },
  { id: 'process', hy: 'Գործընթաց և վիդեո', en: 'Process', ru: 'Процесс' },
  { id: 'contact', hy: 'Կապ', en: 'Contact', ru: 'Контакт' },
];

export const ScrollProgressBar: React.FC = () => {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      setPct(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="print:hidden fixed top-0 left-0 right-0 h-[2.5px] z-50 pointer-events-none bg-transparent"
    >
      <div
        className="h-full transition-[width] duration-100 ease-out"
        style={{
          width: `${pct}%`,
          background: 'linear-gradient(90deg, #d9a13b 0%, #ecc474 48%, #6fa3e6 100%)',
          boxShadow: '0 0 10px rgba(236, 196, 116, 0.55)',
        }}
      />
    </div>
  );
};

export const CursorSpotlight: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const onMove = (e: PointerEvent) => {
      const el = dotRef.current;
      if (!el) return;
      el.style.transform = `translate3d(${e.clientX - 180}px, ${e.clientY - 180}px, 0)`;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="print:hidden hidden lg:block fixed top-0 left-0 w-[360px] h-[360px] rounded-full pointer-events-none z-[1] opacity-40"
      style={{
        background:
          'radial-gradient(circle, rgba(236,196,116,0.16) 0%, rgba(45,98,181,0.12) 40%, transparent 72%)',
        willChange: 'transform',
      }}
    />
  );
};

export const SubtleSnowOverlay: React.FC<{ enabled: boolean }> = ({ enabled }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const flakes = Array.from({ length: 42 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 0.9 + Math.random() * 1.9,
      s: 0.35 + Math.random() * 0.75,
      d: (Math.random() - 0.5) * 0.35,
    }));

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(244, 242, 237, 0.42)';
      for (const f of flakes) {
        f.y += f.s;
        f.x += f.d;
        if (f.y > canvas.height + 6) {
          f.y = -6;
          f.x = Math.random() * canvas.width;
        }
        if (f.x < -6) f.x = canvas.width + 6;
        if (f.x > canvas.width + 6) f.x = -6;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="print:hidden fixed inset-0 pointer-events-none z-[2] opacity-80"
    />
  );
};

export const SectionDotsNav: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [activeId, setActiveId] = useState('top');

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + window.innerHeight * 0.35;
      let current = 'top';
      for (const item of SECTION_DOTS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= y) {
          current = item.id;
        }
      }
      setActiveId(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      aria-label="Section progress"
      className="print:hidden hidden xl:flex fixed left-4 top-1/2 -translate-y-1/2 z-30 flex-col gap-3"
    >
      {SECTION_DOTS.map((s) => {
        const isActive = activeId === s.id;
        const label = lang === 'hy' ? s.hy : lang === 'ru' ? s.ru : s.en;
        return (
          <a
            key={s.id}
            href={`#${s.id}`}
            title={label}
            aria-label={label}
            className="group flex items-center gap-2"
          >
            <span
              className={`block rounded-full transition-all duration-200 ${
                isActive
                  ? 'w-2.5 h-2.5 bg-[#ecc474] shadow-[0_0_10px_rgba(236,196,116,0.75)]'
                  : 'w-1.5 h-1.5 bg-[#6fa3e6]/45 group-hover:bg-[#ecc474]/85'
              }`}
            />
            <span
              className={`text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#0d172a]/90 border border-[#6fa3e6]/22 transition-opacity whitespace-nowrap ${
                isActive ? 'opacity-100 text-[#ecc474]' : 'opacity-0 group-hover:opacity-100 text-[#d6dce8]'
              }`}
            >
              {label}
            </span>
          </a>
        );
      })}
    </nav>
  );
};

export const ToastHost: React.FC = () => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const onToast = (ev: Event) => {
      const text = String((ev as CustomEvent).detail || '');
      if (!text) return;
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-2), { id, text }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2800);
    };
    window.addEventListener('ra-toast', onToast);
    return () => window.removeEventListener('ra-toast', onToast);
  }, []);

  if (toasts.length === 0) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="print:hidden fixed top-20 right-4 sm:right-6 z-50 flex flex-col gap-2 pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#d9a13b]/55 bg-[#0d172a]/95 backdrop-blur-md text-xs font-medium text-[#f4f2ed] shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
        >
          <Check className="w-3.5 h-3.5 text-[#ecc474] shrink-0" />
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
};

export const CookieNotice: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [visible, setVisible] = useState(() => {
    try {
      return !localStorage.getItem('ra_cookie_choice');
    } catch {
      return false;
    }
  });

  if (!visible) return null;

  const choose = (val: 'accept' | 'essential') => {
    try {
      localStorage.setItem('ra_cookie_choice', val);
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <div className="print:hidden fixed bottom-20 lg:bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm z-40 rounded-2xl border border-[#6fa3e6]/28 bg-[#0d172a]/95 backdrop-blur-md p-4 shadow-[0_16px_42px_rgba(0,0,0,0.5)]">
      <div className="flex items-start gap-3">
        <Cookie className="w-4 h-4 text-[#ecc474] shrink-0 mt-0.5" />
        <div className="space-y-2.5 text-[11.5px] leading-relaxed text-[#a6b0c3]">
          <p>
            {lang === 'hy'
              ? 'Կայքն օգտագործում է միայն անհրաժեշտ տեղական հիշողություն՝ լեզուն, արժույթը և ընտրյալ աշխատանքները պահելու համար։'
              : lang === 'ru'
              ? 'Сайт использует только необходимое локальное хранилище для языка, валюты и избранных работ.'
              : 'This site uses essential local storage only to remember your language, currency, and saved artworks.'}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => choose('accept')}
              className="h-7 px-3 rounded-lg bg-[#d9a13b] text-[#070b14] text-[11px] font-semibold"
            >
              {lang === 'hy' ? 'Հասկանալի է' : lang === 'ru' ? 'Понятно' : 'Got it'}
            </button>
            <button
              type="button"
              onClick={() => choose('essential')}
              className="h-7 px-2.5 rounded-lg border border-[#6fa3e6]/25 text-[#d6dce8] text-[11px]"
            >
              {lang === 'hy' ? 'Միայն անհրաժեշտ' : lang === 'ru' ? 'Только нужные' : 'Essential'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface QuickGuidesStripProps {
  lang: Lang;
}

export const QuickGuidesStrip: React.FC<QuickGuidesStripProps> = ({ lang }) => {
  const buttons: Array<{ kind: Exclude<GuideModalKind, null>; label: string; Icon: React.FC<{ className?: string }> }> = [
    { kind: 'about', label: lang === 'hy' ? 'Հեղինակի մասին' : lang === 'ru' ? 'О художнике' : 'About Artist', Icon: User },
    { kind: 'techniques', label: lang === 'hy' ? 'Տեխնիկաներ' : lang === 'ru' ? 'Техники' : 'Techniques', Icon: Layers },
    { kind: 'wallPrep', label: lang === 'hy' ? 'Պատի պատրաստում' : lang === 'ru' ? 'Подготовка стены' : 'Wall Prep Guide', Icon: BookOpen },
    { kind: 'photoGuide', label: lang === 'hy' ? 'Լուսանկարի խորհուրդներ' : lang === 'ru' ? 'Фото для портрета' : 'Photo Guide', Icon: Camera },
    { kind: 'wizard', label: lang === 'hy' ? 'Արագ պատվերի օգնական' : lang === 'ru' ? 'Помощник заказа' : 'Order Wizard', Icon: Wand2 },
    { kind: 'prefs', label: lang === 'hy' ? 'Կարգավորումներ' : lang === 'ru' ? 'Настройки' : 'Preferences', Icon: SlidersHorizontal },
  ];

  return (
    <section className="print:hidden py-10 border-t border-[#6fa3e6]/15">
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {buttons.map(({ kind, label, Icon }) => (
          <button
            key={kind}
            type="button"
            onClick={() => openGuideModal(kind)}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-xl border border-[#6fa3e6]/24 bg-[#0d172a]/80 text-xs font-medium text-[#d6dce8] hover:border-[#d9a13b]/65 hover:text-[#ecc474] transition-colors"
          >
            <Icon className="w-3.5 h-3.5 text-[#ecc474]" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

interface GuideModalsHostProps {
  lang: Lang;
  currency: Currency;
  fontScale: 'normal' | 'lg' | 'xl';
  reducedMotion: boolean;
  spotlight: boolean;
  snow: boolean;
  onChangeLang: (l: Lang) => void;
  onChangeCurrency: (c: Currency) => void;
  onChangeFontScale: (fs: 'normal' | 'lg' | 'xl') => void;
  onToggleReducedMotion: () => void;
  onToggleSpotlight: () => void;
  onToggleSnow: () => void;
  onSendPreset: (topic: string, message: string) => void;
}

const PALETTES = [
  { id: 'gold-blue', name: 'Gold & Lapis', colors: ['#ecc474', '#2d62b5', '#0e182b'] },
  { id: 'warm-earth', name: 'Warm Earth', colors: ['#d69c65', '#8a5233', '#efe5d8'] },
  { id: 'mono', name: 'Graphite Mono', colors: ['#111827', '#6b7280', '#f3f4f6'] },
  { id: 'fresh-sky', name: 'Sky & Stone', colors: ['#38bdf8', '#1d4ed8', '#cbd5e1'] },
];

export const GuideModalsHost: React.FC<GuideModalsHostProps> = ({
  lang,
  currency,
  fontScale,
  reducedMotion,
  spotlight,
  snow,
  onChangeLang,
  onChangeCurrency,
  onChangeFontScale,
  onToggleReducedMotion,
  onToggleSpotlight,
  onToggleSnow,
  onSendPreset,
}) => {
  const [modal, setModal] = useState<GuideModalKind>(null);
  const [wizType, setWizType] = useState<'mural' | 'portrait'>('mural');
  const [wizGift, setWizGift] = useState<'self' | 'gift' | 'business'>('self');
  const [wizPalette, setWizPalette] = useState('gold-blue');

  useEffect(() => {
    const onOpen = (ev: Event) => {
      const k = (ev as CustomEvent<GuideModalKind>).detail;
      if (k) setModal(k);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModal(null);
    };
    window.addEventListener('ra-open-guide', onOpen);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('ra-open-guide', onOpen);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (!modal) return null;

  const title = (() => {
    if (modal === 'about') return lang === 'hy' ? 'Ռաֆայել Աթայանի մասին' : lang === 'ru' ? 'О Рафаэле Атаяне' : 'About Rafayel Atayan';
    if (modal === 'techniques') return lang === 'hy' ? 'Արվեստի տեխնիկաներ' : lang === 'ru' ? 'Техники работы' : 'Art Techniques';
    if (modal === 'wallPrep') return lang === 'hy' ? 'Ինչպես պատրաստել պատը' : lang === 'ru' ? 'Как подготовить стену' : 'Wall Preparation Guide';
    if (modal === 'photoGuide') return lang === 'hy' ? 'Լուսանկարի խորհուրդներ դիմանկարի համար' : lang === 'ru' ? 'Советы по фото для портрета' : 'Portrait Photo Guide';
    if (modal === 'wizard') return lang === 'hy' ? 'Արագ պատվերի օգնական' : lang === 'ru' ? 'Быстрый помощник заказа' : 'Quick Order Wizard';
    return lang === 'hy' ? 'Կայքի կարգավորումներ' : lang === 'ru' ? 'Настройки интерфейса' : 'Display Preferences';
  })();

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => setModal(null)}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[88dvh] overflow-y-auto rounded-2xl border border-[#6fa3e6]/30 bg-[#0d172a] p-6 space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#6fa3e6]/16">
          <h3 className="font-display text-lg font-semibold text-[#f4f2ed] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#ecc474]" />
            <span>{title}</span>
          </h3>
          <button
            type="button"
            onClick={() => setModal(null)}
            aria-label="Close"
            className="w-8 h-8 rounded-full border border-[#6fa3e6]/25 flex items-center justify-center text-[#f4f2ed] hover:border-[#d9a13b]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {modal === 'about' && (
          <div className="space-y-3 text-sm text-[#a6b0c3] leading-relaxed">
            <p>
              {lang === 'hy'
                ? 'Ռաֆայել Աթայանը (ծնվ․ 2008 թ․) հայ նկարիչ է, ով 14 տարեկանից ստեղծում է մատիտով ու կետային գրաֆիկայով (stippling) դիմանկարներ, իսկ 16 տարեկանից՝ մեծածավալ որմնանկարներ։'
                : lang === 'ru'
                ? 'Рафаэль Атаян (род. 2008) — армянский художник. С 14 лет создаёт портреты карандашом и в технике stippling, а с 16 лет — масштабные уличные муралы.'
                : 'Rafayel Atayan (b. 2008) is an Armenian artist creating graphite and stippling portraits since age 14 and monumental outdoor murals since age 16.'}
            </p>
            <p>
              {lang === 'hy'
                ? 'Ծնվել և մեծացել է Սյունիքի մարզում՝ որտեղ և իրականացրել է իր առաջին խոշոր որմնանկարները։ Այսօր պատրաստ է համագործակցության Հայաստանի տարբեր քաղաքներում և ամբողջ աշխարհում։'
                : lang === 'ru'
                ? 'Вырос в Сюнике, где создал первые крупные муралы. Сегодня открыт к сотрудничеству в разных городах Армении и по всему миру.'
                : 'Born and raised in Syunik, Armenia, where his first monumental murals were painted. Available today across Armenia and for commissions worldwide.'}
            </p>
          </div>
        )}

        {modal === 'techniques' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs leading-relaxed">
            <div className="rounded-xl border border-[#ecc474]/30 bg-[#080f1e] p-4 space-y-2">
              <h4 className="font-semibold text-[#ecc474]">
                {lang === 'hy' ? 'Որմնանկարչություն (Murals)' : lang === 'ru' ? 'Муралы на стенах' : 'Wall Murals'}
              </h4>
              <p className="text-[#a6b0c3]">
                {lang === 'hy'
                  ? 'Ջրային և պրոֆեսիոնալ աերոզոլային ներկեր (MTN 94, Montana Black, Molotow), երկարատև UV պաշտպանիչ շերտ։ Հարմար է թե՛ ներսի, թե՛ դրսի հարթ պատերի համար։'
                  : 'Water-based and professional spray pigments (MTN 94, Montana Black, Molotow) sealed with UV-protective coat for interior and exterior walls.'}
              </p>
            </div>
            <div className="rounded-xl border border-[#6fa3e6]/30 bg-[#080f1e] p-4 space-y-2">
              <h4 className="font-semibold text-[#7fb0f0]">
                {lang === 'hy' ? 'Սև մատիտ և Stippling' : lang === 'ru' ? 'Чёрный карандаш и Stippling' : 'Graphite & Stippling'}
              </h4>
              <p className="text-[#a6b0c3]">
                {lang === 'hy'
                  ? 'Հազարավոր մանր կետերով և սահուն ստվերումով ձեռագործ դիմանկարներ՝ խիտ արխիվային թղթի վրա։ Բարձր հստակություն և երկար տարիների պահպանում։'
                  : 'Thousands of precise ink dots and smooth graphite shading on heavy archival paper for museum-grade detail and longevity.'}
              </p>
            </div>
          </div>
        )}

        {modal === 'wallPrep' && (
          <ul className="space-y-2.5 text-sm text-[#a6b0c3] leading-relaxed list-disc pl-5">
            <li>{lang === 'hy' ? 'Մակերեսը պետք է լինի չոր, հարթ և զերծ փոշուց ու ճաքերից։' : 'The wall should be dry, reasonably smooth, and free of dust or loose paint.'}</li>
            <li>{lang === 'hy' ? 'Ցանկալի է նախապես քսել սպիտակ կամ բաց մոխրագույն գրունտ։' : 'A light white or pale primer coat helps colors stay vivid and accurate.'}</li>
            <li>{lang === 'hy' ? 'Ապահովել մոտեցման հնարավորություն՝ սանդուղք կամ փայտամած տեղադրելու համար։' : 'Ensure clear access along the wall for ladder or scaffolding setup.'}</li>
            <li>{lang === 'hy' ? 'Պահպանել սեփականատիրոջ կամ համայնքի նախնական թույլտվությունը։' : 'Confirm owner or property permission before painting begins.'}</li>
          </ul>
        )}

        {modal === 'photoGuide' && (
          <ul className="space-y-2.5 text-sm text-[#a6b0c3] leading-relaxed list-disc pl-5">
            <li>{lang === 'hy' ? 'Ընտրեք ցերեկային բնական լույսով լուսանկար՝ առանց ուժեղ սպիտակեցնող ֆլեշի։' : 'Choose natural daylight photos without harsh direct camera flash.'}</li>
            <li>{lang === 'hy' ? 'Աչքերը և դեմքի մանրամասները պետք է պարզ երևան խոշորացնելիս։' : 'Eyes and facial features should remain sharp when zoomed in.'}</li>
            <li>{lang === 'hy' ? 'Խուսափեք էկրանից արված սքրինշոթներից՝ ուղարկեք բնօրինակ ֆայլը։' : 'Send the original photo file rather than a compressed screenshot.'}</li>
            <li>{lang === 'hy' ? 'Կարելի է համադրել 2–3 առանձին լուսանկար մեկ ընդհանուր դիմանկարի մեջ։' : 'Multiple separate photos can be combined into one harmonious portrait.'}</li>
          </ul>
        )}

        {modal === 'wizard' && (
          <div className="space-y-4 text-xs">
            <div className="space-y-2">
              <p className="font-semibold text-[#ecc474]">
                {lang === 'hy' ? '1. Ի՞նչ տեսակի աշխատանք եք փնտրում։' : lang === 'ru' ? '1. Какой тип работы нужен?' : '1. What type of artwork?'}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWizType('mural')}
                  className={`py-2.5 px-3 rounded-xl border font-semibold ${
                    wizType === 'mural' ? 'border-[#d9a13b] bg-[#d9a13b]/20 text-[#f4f2ed]' : 'border-[#6fa3e6]/22 text-[#a6b0c3]'
                  }`}
                >
                  {lang === 'hy' ? 'Որմնանկար պատի վրա' : lang === 'ru' ? 'Мурал на стене' : 'Wall Mural'}
                </button>
                <button
                  type="button"
                  onClick={() => setWizType('portrait')}
                  className={`py-2.5 px-3 rounded-xl border font-semibold ${
                    wizType === 'portrait' ? 'border-[#d9a13b] bg-[#d9a13b]/20 text-[#f4f2ed]' : 'border-[#6fa3e6]/22 text-[#a6b0c3]'
                  }`}
                >
                  {lang === 'hy' ? 'Դիմանկար թղթի վրա' : lang === 'ru' ? 'Портрет на бумаге' : 'Portrait on Paper'}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-[#ecc474]">
                {lang === 'hy' ? '2. Ո՞ւմ համար է պատվերը։' : lang === 'ru' ? '2. Для кого работа?' : '2. Who is this for?'}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: 'self', hy: 'Ինձ / տան', en: 'Home / Personal', ru: 'Для себя' },
                  { id: 'gift', hy: 'Նվեր', en: 'Special Gift', ru: 'Подарок' },
                  { id: 'business', hy: 'Բիզնես / դպրոց', en: 'Business / Org', ru: 'Бизнес' },
                ] as const).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setWizGift(opt.id)}
                    className={`py-2 px-2 rounded-xl border font-medium ${
                      wizGift === opt.id ? 'border-[#d9a13b] bg-[#d9a13b]/20 text-[#f4f2ed]' : 'border-[#6fa3e6]/22 text-[#a6b0c3]'
                    }`}
                  >
                    {opt[lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-semibold text-[#ecc474] flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5" />
                <span>{lang === 'hy' ? '3. Նախընտրելի գունապնակ' : lang === 'ru' ? '3. Цветовая палитра' : '3. Preferred Color Mood'}</span>
              </p>
              <div className="grid grid-cols-2 gap-2">
                {PALETTES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setWizPalette(p.id)}
                    className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border ${
                      wizPalette === p.id ? 'border-[#d9a13b] bg-[#d9a13b]/18 text-[#f4f2ed]' : 'border-[#6fa3e6]/22 text-[#a6b0c3]'
                    }`}
                  >
                    <span className="font-medium truncate">{p.name}</span>
                    <span className="flex items-center gap-1 shrink-0">
                      {p.colors.map((c) => (
                        <span key={c} className="w-3 h-3 rounded-full border border-white/25" style={{ backgroundColor: c }} />
                      ))}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const palName = PALETTES.find((p) => p.id === wizPalette)?.name || wizPalette;
                const msg =
                  lang === 'hy'
                    ? `Արագ պատվերի օգնական․ ${wizType === 'mural' ? 'Որմնանկար' : 'Դիմանկար'} | Նպատակ՝ ${wizGift} | Գունապնակ՝ ${palName}։ Մանրամասներ՝ `
                    : `Order Wizard: ${wizType} | Purpose: ${wizGift} | Palette: ${palName}. Details: `;
                setModal(null);
                onSendPreset(wizType, msg);
              }}
              className="w-full h-10 rounded-xl bg-[#d9a13b] text-[#070b14] font-semibold"
            >
              {lang === 'hy' ? 'Փոխանցել կապի ձևին' : lang === 'ru' ? 'Перейти к заявке' : 'Continue to Inquiry'}
            </button>
          </div>
        )}

        {modal === 'prefs' && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#d6dce8] font-medium">{lang === 'hy' ? 'Լեզու' : lang === 'ru' ? 'Язык' : 'Language'}</span>
              <div className="inline-flex gap-1 p-1 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/22">
                {(['hy', 'en', 'ru'] as Lang[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => onChangeLang(l)}
                    className={`px-2.5 py-1 rounded font-semibold ${lang === l ? 'bg-[#d9a13b] text-[#070b14]' : 'text-[#a6b0c3]'}`}
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[#d6dce8] font-medium">{lang === 'hy' ? 'Արժույթ' : lang === 'ru' ? 'Валюта' : 'Currency'}</span>
              <div className="inline-flex gap-1 p-1 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/22">
                {(['AMD', 'USD', 'EUR'] as Currency[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onChangeCurrency(c)}
                    className={`px-2.5 py-1 rounded font-semibold ${currency === c ? 'bg-[#d9a13b] text-[#070b14]' : 'text-[#a6b0c3]'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[#d6dce8] font-medium">{lang === 'hy' ? 'Տեքստի չափս' : lang === 'ru' ? 'Размер текста' : 'Text Size'}</span>
              <div className="inline-flex gap-1 p-1 rounded-lg bg-[#080f1e] border border-[#6fa3e6]/22">
                {(['normal', 'lg', 'xl'] as const).map((fs) => (
                  <button
                    key={fs}
                    type="button"
                    onClick={() => onChangeFontScale(fs)}
                    className={`px-2.5 py-1 rounded font-semibold ${fontScale === fs ? 'bg-[#d9a13b] text-[#070b14]' : 'text-[#a6b0c3]'}`}
                  >
                    {fs === 'normal' ? 'A' : fs === 'lg' ? 'A+' : 'A++'}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#6fa3e6]/16 space-y-2.5">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-[#d6dce8]">
                  {lang === 'hy' ? 'Առանց ավելորդ անիմացիաների (Reduced Motion)' : lang === 'ru' ? 'Уменьшить анимацию' : 'Reduced Motion'}
                </span>
                <input type="checkbox" checked={reducedMotion} onChange={onToggleReducedMotion} className="accent-[#d9a13b] w-4 h-4" />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-[#d6dce8]">
                  {lang === 'hy' ? 'Լույսը մարել / կենտրոնացված դիտում (Spotlight)' : lang === 'ru' ? 'Режим подсветки (Spotlight)' : 'Museum Spotlight Glow'}
                </span>
                <input type="checkbox" checked={spotlight} onChange={onToggleSpotlight} className="accent-[#d9a13b] w-4 h-4" />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-[#d6dce8]">
                  {lang === 'hy' ? 'Թեթև ձմեռային ձյուն ֆոնում' : lang === 'ru' ? 'Лёгкий зимний снег' : 'Subtle Winter Snow'}
                </span>
                <input type="checkbox" checked={snow} onChange={onToggleSnow} className="accent-[#d9a13b] w-4 h-4" />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
