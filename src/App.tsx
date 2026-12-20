import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, Lock, Menu, Moon, Plus, Sun, X } from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import {
  FAQ_DATA,
  Lang,
  MATERIALS_DATA,
  PIN_COORDS,
  PROCESS_DATA,
  UI_TEXT,
  WorkItem,
  WORKS,
} from './data/portfolioData';
import { auth, db, handleFirestoreError, OperationType, testConnection } from './lib/firebase';
import { BrandMark } from './components/BrandMark';
import { ArtworkImage } from './components/ArtworkImage';
import { HeroShowcase } from './components/HeroShowcase';
import { CreativeTimeline } from './components/CreativeTimeline';
import { BeforeAfterSlider } from './components/BeforeAfterSlider';
import { WallMockupStudio } from './components/WallMockupStudio';
import { KajaranMap } from './components/KajaranMap';
import { LightboxModal } from './components/LightboxModal';
import { CalculatorAndPricing } from './components/CalculatorAndPricing';
import { PortraitOrderHelper } from './components/PortraitOrderHelper';
import { ProcessReelsGallery } from './components/ProcessReelsGallery';
import { ShopSection } from './components/ShopSection';
import { BookingCalendar } from './components/BookingCalendar';
import { OrderTracker } from './components/OrderTracker';
import { ReviewsSection } from './components/ReviewsSection';
import { PressSection } from './components/PressSection';
import { QrPlaqueGenerator } from './components/QrPlaqueGenerator';
import { SponsorPdfDeck } from './components/SponsorPdfDeck';
import { AdminPanel } from './components/AdminPanel';
import { ContactSection } from './components/ContactSection';

const ATTACH_LABELS = {
  hy: { mockup: 'Կցված է պատի նախադիտում', portrait: 'Կցված է դիմանկարի հղման լուսանկար' },
  en: { mockup: 'Wall mockup attached', portrait: 'Portrait reference photo attached' },
  ru: { mockup: 'Прикреплено превью стены', portrait: 'Прикреплено фото-референс портрета' },
} as const;

type ThemeMode = 'dark' | 'light';

export default function App() {
  const [lang, setLang] = useState<Lang>('hy');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('ra_theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [refreshToken, setRefreshToken] = useState(0);
  const [remoteWorks, setRemoteWorks] = useState<WorkItem[]>([]);

  const [categoryFilter, setCategoryFilter] = useState<'all' | 'mural' | 'drawing'>('all');
  const [yearFilter, setYearFilter] = useState<'all' | '2026' | '2024' | '2023'>('all');
  const [lightboxWork, setLightboxWork] = useState<WorkItem | null>(null);
  const [selectedMapWorkId, setSelectedMapWorkId] = useState<number>(2);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const [presetTopic, setPresetTopic] = useState('mural');
  const [presetMessage, setPresetMessage] = useState('');
  const [attachedMockupUrl, setAttachedMockupUrl] = useState<string | null>(null);
  const [attachmentKind, setAttachmentKind] = useState<'mockup' | 'portrait'>('mockup');
  const messageInputRef = useRef<HTMLTextAreaElement | null>(null);

  const t = UI_TEXT[lang];

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('ra_theme', theme);
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    let active = true;
    async function loadArtworks() {
      try {
        const q = query(collection(db, 'artworks'), orderBy('createdAt', 'desc'), limit(24));
        const snap = await getDocs(q);
        if (!active) return;
        const mapped: WorkItem[] = snap.docs.map((d, idx) => {
          const data = d.data() as Record<string, any>;
          const yr = String(data.year || '2026');
          const safeYear: '2026' | '2024' | '2023' =
            yr === '2023' ? '2023' : yr === '2024' ? '2024' : '2026';
          const loc = {
            title: String(data.title || 'Artwork'),
            shortLabel: String(data.title || 'Artwork'),
            streetLabel: String(data.location || 'Kajaran'),
            metaLeft: `${safeYear} · ${data.category === 'drawing' ? 'Drawing' : 'Mural'}`,
            metaRight: safeYear,
            surfaceNote: '',
            specs: data.specs ? [String(data.specs)] : [],
            story: data.description ? [String(data.description)] : [''],
          };
          return {
            id: 1000 + idx,
            category: data.category === 'drawing' ? 'drawing' : 'mural',
            year: safeYear,
            surfaceKind: null,
            img:
              typeof data.imageUrl === 'string' && data.imageUrl.startsWith('https://')
                ? data.imageUrl
                : '/src/assets/images/hero_mural_clean_1797767604284.jpg',
            hy: loc,
            en: loc,
            ru: loc,
          };
        });
        setRemoteWorks(mapped);
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.LIST, 'artworks');
        } catch {
          // ignore if unavailable offline
        }
      }
    }
    loadArtworks();
    return () => {
      active = false;
    };
  }, [refreshToken]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      setScrolled(y > 20);
      setShowBackTop(y > 480);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const match = window.location.hash.match(/^#work-(\d+)$/);
    if (match && PIN_COORDS[Number(match[1])]) {
      const id = Number(match[1]);
      setSelectedMapWorkId(id);
      setTimeout(() => {
        document.getElementById('map')?.scrollIntoView({ behavior: 'smooth' });
      }, 450);
    }
  }, []);

  const allWorks = useMemo(() => [...remoteWorks, ...WORKS], [remoteWorks]);

  const filteredWorks = useMemo(
    () =>
      allWorks.filter(
        (w) =>
          (categoryFilter === 'all' || w.category === categoryFilter) &&
          (yearFilter === 'all' || w.year === yearFilter)
      ),
    [allWorks, categoryFilter, yearFilter]
  );

  const handleStepLightbox = (dir: number) => {
    if (!lightboxWork || filteredWorks.length === 0) return;
    const idx = filteredWorks.findIndex((w) => w.id === lightboxWork.id);
    const nextIdx = idx === -1 ? 0 : (idx + dir + filteredWorks.length) % filteredWorks.length;
    setLightboxWork(filteredWorks[nextIdx]);
  };

  const handleShowOnMap = (workId: number) => {
    setLightboxWork(null);
    setSelectedMapWorkId(workId);
    document.getElementById('map')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendPreset = (type: string, text: string) => {
    setPresetTopic(type);
    setPresetMessage(text);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => messageInputRef.current?.focus(), 420);
  };

  const handleAttachMockup = (dataUrl: string, note: string) => {
    setAttachmentKind('mockup');
    setAttachedMockupUrl(dataUrl);
    setPresetTopic('mural');
    setPresetMessage(note);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => messageInputRef.current?.focus(), 420);
  };

  const handleSendPortraitOrder = (summary: string, refPhotoDataUrl: string | null) => {
    if (refPhotoDataUrl) {
      setAttachmentKind('portrait');
      setAttachedMockupUrl(refPhotoDataUrl);
    }
    setPresetTopic('portrait');
    setPresetMessage(summary);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => messageInputRef.current?.focus(), 420);
  };

  const handleFilterYearFromTimeline = (year: '2023' | '2024' | '2026') => {
    setCategoryFilter('all');
    setYearFilter(year);
  };

  const navItems = [
    { href: '#works', label: t.navWorks },
    { href: '#shop', label: lang === 'hy' ? 'Խանութ' : lang === 'ru' ? 'Магазин' : 'Shop' },
    { href: '#map', label: t.navMap },
    { href: '#calendar', label: lang === 'hy' ? 'Օրացույց' : lang === 'ru' ? 'Календарь' : 'Calendar' },
    { href: '#order-tracker', label: lang === 'hy' ? 'Պատվեր' : lang === 'ru' ? 'Статус' : 'Track' },
  ];

  return (
    <div className="relative min-h-screen text-[#f4f2ed]">
      {/* Lapis Lazuli Blue & Antique Gold Gallery Backdrop */}
      <div className="gallery-backdrop" aria-hidden="true" />
      <div className="gallery-grain" aria-hidden="true" />
      <div className="gallery-plinth-lines" aria-hidden="true" />

      {/* Top Bar Contract: single row, 3 clean zones */}
      <header
        className={`sticky top-0 z-40 transition-colors duration-200 ${
          scrolled
            ? 'bg-[#070d19]/92 backdrop-blur-md border-b border-[#6fa3e6]/20'
            : 'bg-[#070d19]/55 backdrop-blur-sm border-b border-transparent'
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 h-[72px] flex items-center justify-between gap-6">
          {/* Zone 1: Brand wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 group"
          >
            <BrandMark className="w-8 h-8 shrink-0" />
            <span className="font-[var(--font-display)] text-base sm:text-lg font-semibold tracking-wider text-[#f4f2ed] group-hover:text-[#ecc474] transition-colors">
              RAFAYEL ATAYAN
            </span>
          </a>

          {/* Zone 2: Clean single-line nav links */}
          <nav className="hidden lg:flex items-center gap-7 text-[13px] font-medium text-[#a6b0c3]">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap shrink-0 hover:text-[#ecc474] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Theme Toggle + Language Toggle + Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Day mode' : 'Night mode'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0d172a] border border-[#6fa3e6]/22 text-[#ecc474] hover:border-[#d9a13b]/60 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="inline-flex items-center rounded-lg bg-[#0d172a] border border-[#6fa3e6]/20 p-0.5">
              {(['hy', 'en', 'ru'] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    lang === code
                      ? 'bg-[#d9a13b] text-[#070b14]'
                      : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                  }`}
                >
                  {code === 'hy' ? 'ՀԱՅ' : code === 'en' ? 'ENG' : 'РУС'}
                </button>
              ))}
            </div>

            <a
              href="#contact"
              className="hidden sm:inline-flex items-center h-9 px-4 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold hover:bg-[#ecc474] transition-colors whitespace-nowrap shrink-0"
            >
              {t.navCta}
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#6fa3e6]/28 text-[#f4f2ed] hover:border-[#d9a13b]/60"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="lg:hidden border-t border-[#6fa3e6]/18 bg-[#091224]/98 backdrop-blur-md px-5 py-4 space-y-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="block py-2.5 text-sm font-medium text-[#d6dce8] hover:text-[#ecc474]"
              >
                {item.label}
              </a>
            ))}
            <a href="#timeline" onClick={() => setMenuOpen(false)} className="block py-2.5 text-sm font-medium text-[#d6dce8] hover:text-[#ecc474]">
              2023 → 2026
            </a>
            <a href="#reviews" onClick={() => setMenuOpen(false)} className="block py-2.5 text-sm font-medium text-[#d6dce8] hover:text-[#ecc474]">
              {lang === 'hy' ? 'Կարծիքներ' : lang === 'ru' ? 'Отзывы' : 'Reviews'}
            </a>
            <a href="#qr-plaque" onClick={() => setMenuOpen(false)} className="block py-2.5 text-sm font-medium text-[#d6dce8] hover:text-[#ecc474]">
              QR Plaque
            </a>
            <a href="#sponsor-pdf" onClick={() => setMenuOpen(false)} className="block py-2.5 text-sm font-medium text-[#d6dce8] hover:text-[#ecc474]">
              Sponsor PDF
            </a>
            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center w-full h-10 rounded-lg bg-[#d9a13b] text-[#070b14] text-sm font-semibold"
            >
              {t.navCta}
            </a>
          </div>
        )}
      </header>

      <main id="top" className="relative z-10 max-w-6xl mx-auto px-5">
        {/* Split-Screen Hero with Exclusive Arched Sculpture Showcase */}
        <section className="pt-10 pb-14 md:pt-14 md:pb-20 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-12 lg:gap-14 items-center">
          <div className="space-y-6">
            <p className="inline-flex items-center gap-2.5 text-xs font-medium tracking-[0.14em] uppercase text-[#7fb0f0]">
              <span className="w-8 h-px bg-gradient-to-r from-[#d9a13b] to-[#6fa3e6]" />
              {t.heroTag}
            </p>
            <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold leading-[1.18] tracking-tight text-[#f4f2ed] max-w-2xl [text-wrap:balance]">
              {t.heroTitle}
            </h1>
            <p className="text-[15px] sm:text-base text-[#a6b0c3] leading-relaxed max-w-xl">
              {t.heroDesc}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#works"
                className="inline-flex items-center justify-center h-11 px-6 rounded-lg bg-[#d9a13b] text-[#070b14] text-sm font-semibold hover:bg-[#ecc474] transition-colors whitespace-nowrap shadow-[0_10px_28px_-10px_rgba(217,161,59,0.55)]"
              >
                {t.heroBtn1}
              </a>
              <a
                href="#portrait-helper"
                className="inline-flex items-center justify-center h-11 px-5 rounded-lg border border-[#6fa3e6]/40 bg-[#142749]/45 text-sm font-medium text-[#e6e9ef] hover:border-[#d9a13b]/70 hover:text-[#ecc474] transition-colors whitespace-nowrap"
              >
                {t.optPortrait}
              </a>
              <a
                href="#calculator"
                className="inline-flex items-center justify-center h-11 px-4 text-sm font-medium text-[#7fb0f0] hover:text-[#ecc474] transition-colors whitespace-nowrap"
              >
                {t.heroBtnCalc}
              </a>
            </div>
          </div>

          <HeroShowcase
            alt="Rafayel Atayan — Kajaran Lapis & Gold Mural"
            label={WORKS[0][lang].shortLabel}
            sublabel={WORKS[0][lang].metaRight}
            flipHint={t.flipHint}
            backMeta={t.backMeta}
            backQuote={t.backQuote}
            backBtn={t.backBtn}
          />
        </section>

        {/* Metrics Row Below Hero Split */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 py-8 border-y border-[#6fa3e6]/16">
          <div>
            <h3 className="text-lg font-semibold text-gold-blue">{t.stat1Title}</h3>
            <p className="mt-1 text-sm text-[#a6b0c3]">{t.stat1}</p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gold-blue tabular-nums">{t.stat2Title}</h3>
            <p className="mt-1 text-sm text-[#a6b0c3]">{t.stat2}</p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gold-blue">{t.stat3Title}</h3>
            <p className="mt-1 text-sm text-[#a6b0c3]">{t.stat3}</p>
          </div>
        </section>

        {/* Editorial Marquee */}
        <div
          className="overflow-hidden py-7 border-b border-[#6fa3e6]/12 select-none"
          aria-hidden="true"
        >
          <div className="marquee-track font-[var(--font-display)] text-lg sm:text-2xl tracking-[0.18em] text-[#7fb0f0]/25">
            <span>RAFAYEL ATAYAN</span><span className="text-[#d9a13b]/55">·</span>
            <span>MURALIST</span><span className="text-[#d9a13b]/55">·</span>
            <span>KAJARAN</span><span className="text-[#d9a13b]/55">·</span>
            <span>STIPPLING</span><span className="text-[#d9a13b]/55">·</span>
            <span>ARMENIA</span><span className="text-[#d9a13b]/55">·</span>
            <span>RAFAYEL ATAYAN</span><span className="text-[#d9a13b]/55">·</span>
            <span>MURALIST</span><span className="text-[#d9a13b]/55">·</span>
            <span>KAJARAN</span><span className="text-[#d9a13b]/55">·</span>
            <span>STIPPLING</span><span className="text-[#d9a13b]/55">·</span>
            <span>ARMENIA</span><span className="text-[#d9a13b]/55">·</span>
          </div>
        </div>

        {/* Selected Works Gallery */}
        <section id="works" className="scroll-mt-24 py-16 md:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
              {t.worksHeading}
            </h2>
            <div className="flex flex-col sm:items-end gap-2.5">
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0d172a] border border-[#6fa3e6]/20 self-start sm:self-auto">
                {(['all', 'mural', 'drawing'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      categoryFilter === cat
                        ? 'bg-[#2d62b5] text-[#f4f2ed]'
                        : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                    }`}
                  >
                    {cat === 'all' ? t.fAll : cat === 'mural' ? t.fMural : t.fDrawing}
                  </button>
                ))}
              </div>
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0d172a] border border-[#6fa3e6]/20 self-start sm:self-auto">
                {(['all', '2026', '2024', '2023'] as const).map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setYearFilter(yr)}
                    className={`px-3 py-1 rounded-md text-xs font-medium tabular-nums transition-colors whitespace-nowrap ${
                      yearFilter === yr
                        ? 'bg-[#d9a13b] text-[#070b14]'
                        : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                    }`}
                  >
                    {yr === 'all' ? t.yAll : yr}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredWorks.length === 0 ? (
            <div className="py-16 px-6 text-center rounded-2xl border border-dashed border-[#6fa3e6]/30 text-sm text-[#a6b0c3]">
              {t.emptyFilter}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredWorks.map((work) => {
                const d = work[lang];
                return (
                  <article
                    key={work.id}
                    onClick={() => setLightboxWork(work)}
                    className="group flex flex-col rounded-2xl overflow-hidden border border-[#6fa3e6]/16 bg-[#0d172a]/90 hover:border-[#d9a13b]/55 transition-colors cursor-pointer"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#080f1d]">
                      <ArtworkImage
                        src={work.img}
                        alt={d.title}
                        label={d.shortLabel}
                        sublabel={d.streetLabel}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                        variant={work.category === 'drawing' ? 'drawing' : 'mural'}
                      />
                    </div>
                    <div className="p-5 flex flex-col flex-1 gap-2.5">
                      <p className="text-xs text-[#ecc474]">
                        {d.metaLeft}
                        <span className="mx-2 text-[#6fa3e6]/45">·</span>
                        <span className="text-[#7fb0f0]">{d.streetLabel}</span>
                      </p>
                      <h3 className="text-[15px] font-semibold text-[#f4f2ed] leading-snug">{d.title}</h3>
                      <p className="text-sm text-[#a6b0c3] line-clamp-3 leading-relaxed">{d.story[0]}</p>
                      <p className="mt-auto pt-3 text-xs text-[#8f9cb5] border-t border-[#6fa3e6]/12 flex items-center justify-between gap-2">
                        <span className="truncate">{d.specs.join(' · ')}</span>
                        <span className="text-[#ecc474] font-medium whitespace-nowrap group-hover:translate-x-0.5 transition-transform">
                          {t.readMore}
                        </span>
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Creative Timeline (2023 → 2026) */}
        <CreativeTimeline lang={lang} onFilterYear={handleFilterYearFromTimeline} />

        {/* Multi-scene Before & After Slider */}
        <BeforeAfterSlider
          lang={lang}
          heading={t.baHeading}
          sub={t.baSub}
          beforeLabel={t.baBefore}
          afterLabel={t.baAfter}
        />

        {/* Interactive Wall Mockup Studio */}
        <WallMockupStudio lang={lang} onAttachMockup={handleAttachMockup} />

        {/* Interactive Kajaran Mural Map */}
        <KajaranMap
          lang={lang}
          selectedWorkId={selectedMapWorkId}
          onSelectWorkId={setSelectedMapWorkId}
          onOpenLightbox={setLightboxWork}
          onSendPreset={handleSendPreset}
        />

        {/* Ready Originals & Signed Prints Shop */}
        <ShopSection lang={lang} onOrderItem={handleSendPreset} refreshToken={refreshToken} />

        {/* Area Estimator & Pricing Guide */}
        <CalculatorAndPricing lang={lang} onSendPreset={handleSendPreset} />

        {/* Portrait Commission Helper */}
        <PortraitOrderHelper lang={lang} onSendPortraitOrder={handleSendPortraitOrder} />

        {/* Availability Calendar */}
        <BookingCalendar lang={lang} onReserve={handleSendPreset} refreshToken={refreshToken} />

        {/* Order Status Tracker */}
        <OrderTracker lang={lang} />

        {/* Materials & Technique */}
        <section id="materials" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
              {t.materialsHeading}
            </h2>
            <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.materialsSub}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MATERIALS_DATA[lang].map((item) => (
              <article
                key={item.num}
                className="flex flex-col rounded-2xl border border-[#6fa3e6]/18 bg-[#0d172a]/85 p-6 gap-3"
              >
                <span className="text-xs font-medium text-[#ecc474] tabular-nums">{item.num}.</span>
                <h3 className="text-base font-semibold text-[#f4f2ed]">{item.title}</h3>
                <p className="text-sm text-[#a6b0c3] leading-relaxed">{item.desc}</p>
                <p className="mt-auto pt-3 text-xs text-[#7fb0f0] border-t border-[#6fa3e6]/14">
                  {item.meta}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Process & Reels Gallery */}
        <section id="process" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
              {t.processHeading}
            </h2>
            <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.processSub}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
            {PROCESS_DATA[lang].map((item) => (
              <article
                key={item.num}
                className="flex flex-col rounded-2xl border border-[#6fa3e6]/18 bg-[#0d172a]/85 p-6 gap-3"
              >
                <span className="text-xs font-medium text-[#ecc474] tabular-nums">{item.num}.</span>
                <h3 className="text-base font-semibold text-[#f4f2ed]">{item.title}</h3>
                <p className="text-sm text-[#a6b0c3] leading-relaxed">{item.desc}</p>
                <p className="mt-auto pt-3 text-xs text-[#7fb0f0] border-t border-[#6fa3e6]/14">
                  {item.meta}
                </p>
              </article>
            ))}
          </div>
          <ProcessReelsGallery lang={lang} videoErrorText={t.videoError} />
        </section>

        {/* Client Reviews */}
        <ReviewsSection lang={lang} user={user} refreshToken={refreshToken} />

        {/* Exhibitions, Awards & Press */}
        <PressSection lang={lang} refreshToken={refreshToken} />

        {/* QR Code & Street Plaque Generator */}
        <QrPlaqueGenerator lang={lang} />

        {/* Downloadable Sponsor PDF Portfolio Deck */}
        <SponsorPdfDeck lang={lang} />

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
              {t.faqHeading}
            </h2>
            <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.faqSub}</p>
          </div>
          <div className="divide-y divide-[#6fa3e6]/16 border-y border-[#6fa3e6]/16">
            {FAQ_DATA[lang].map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left text-[15px] font-medium text-[#f4f2ed] hover:text-[#ecc474] transition-colors"
                  >
                    <span>{item.q}</span>
                    <Plus
                      className={`w-4 h-4 shrink-0 text-[#ecc474] transition-transform duration-200 ${
                        isOpen ? 'rotate-45' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm text-[#a6b0c3] leading-relaxed max-w-3xl">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Contact & Sponsorship */}
        <ContactSection
          lang={lang}
          presetTopic={presetTopic}
          presetMessage={presetMessage}
          attachedMockupUrl={attachedMockupUrl}
          attachmentLabel={ATTACH_LABELS[lang][attachmentKind]}
          onClearMockup={() => setAttachedMockupUrl(null)}
          onChangeTopic={setPresetTopic}
          onChangeMessage={setPresetMessage}
          messageInputRef={messageInputRef}
        />
      </main>

      <footer className="relative z-10 border-t border-[#6fa3e6]/16 py-8 px-5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[#8f9cb5]">
          <span>© 2026 Rafayel Atayan · atayanart.com</span>
          <button
            type="button"
            onClick={() => setAdminOpen(true)}
            className="inline-flex items-center gap-1.5 text-[#8f9cb5] hover:text-[#ecc474] transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>
        </div>
      </footer>

      {showBackTop && (
        <button
          type="button"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed right-5 bottom-5 z-30 w-10 h-10 rounded-full bg-[#0d182c]/95 border border-[#d9a13b]/55 text-[#ecc474] flex items-center justify-center shadow-[0_6px_22px_rgba(0,0,0,0.5)] hover:bg-[#d9a13b] hover:text-[#070b14] transition-colors"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      <LightboxModal
        work={lightboxWork}
        lang={lang}
        onClose={() => setLightboxWork(null)}
        onPrev={() => handleStepLightbox(-1)}
        onNext={() => handleStepLightbox(1)}
        onShowOnMap={handleShowOnMap}
      />

      <AdminPanel
        open={adminOpen}
        lang={lang}
        user={user}
        onClose={() => setAdminOpen(false)}
        onDataChanged={() => setRefreshToken((n) => n + 1)}
      />
    </div>
  );
}
