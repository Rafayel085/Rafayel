import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, Calendar, Clock, Columns2, Heart, LayoutGrid, Link2, Lock, Mail, Menu, Moon, Play, Plus, Rows3, Search, Send, Shield, Shuffle, Sun, ThumbsUp, X } from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, User } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, limit, orderBy, query } from 'firebase/firestore';
import {
  CONTACT,
  FAQ_DATA,
  Lang,
  MATERIALS_DATA,
  PIN_COORDS,
  PROCESS_DATA,
  UI_TEXT,
  WorkItem,
  WORKS,
} from './data/portfolioData';
import { auth, db, googleProvider, handleFirestoreError, isAdminUser, OperationType, testConnection } from './lib/firebase';
import { Currency } from './lib/currency';
import { DEFAULT_SITE_SETTINGS, getQueueLabel, SiteSettings } from './lib/promoAndVcard';
import { BrandMark } from './components/BrandMark';
import { ArtworkImage } from './components/ArtworkImage';
import { HeroShowcase } from './components/HeroShowcase';
import { CreativeTimeline } from './components/CreativeTimeline';
import { BeforeAfterSlider } from './components/BeforeAfterSlider';
import { ScaleAndCoverage } from './components/ScaleAndCoverage';
import { WallMockupStudio } from './components/WallMockupStudio';
import { KajaranMap } from './components/KajaranMap';
import { OpenAirMuseum } from './components/OpenAirMuseum';
import { LightboxModal } from './components/LightboxModal';
import { ArtworkCompareModal } from './components/ArtworkCompareModal';
import { CalculatorAndPricing } from './components/CalculatorAndPricing';
import { PortraitOrderHelper } from './components/PortraitOrderHelper';
import { ProcessReelsGallery } from './components/ProcessReelsGallery';
import { BookingCalendar } from './components/BookingCalendar';
import { OrderTracker } from './components/OrderTracker';
import { ReviewsSection } from './components/ReviewsSection';
import { PressSection } from './components/PressSection';
import { QrPlaqueGenerator } from './components/QrPlaqueGenerator';
import { SponsorPdfDeck } from './components/SponsorPdfDeck';
import { AdminPanel } from './components/AdminPanel';
import { ContactSection } from './components/ContactSection';
import { NewWorkAlertStrip } from './components/NewWorkAlertStrip';
import { QuickContactDock } from './components/QuickContactDock';
import { MusicToggle } from './components/MusicToggle';
import { MobileBottomNav } from './components/MobileBottomNav';
import { QuickSearchModal } from './components/QuickSearchModal';
import { PromoCountdownStrip } from './components/PromoCountdownStrip';
import { DiscoveryStudio } from './components/DiscoveryStudio';
import { ClientStudioTools } from './components/ClientStudioTools';
import { ClientHubSection } from './components/ClientHubSection';
import { CommunityAndArchive } from './components/CommunityAndArchive';
import { GiftCardGenerator } from './components/GiftCardGenerator';
import { PortraitFramePreview } from './components/PortraitFramePreview';
import { CompactPaymentStrip } from './components/PaymentLogos';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import {
  CookieNotice,
  CursorSpotlight,
  emitToast,
  GuideModalsHost,
  QuickGuidesStrip,
  ScrollProgressBar,
  SectionDotsNav,
  SubtleSnowOverlay,
  ToastHost,
} from './components/ExperienceEnhancements';
import { StoryCardGenerator } from './components/StoryCardGenerator';
import {
  BackToPrevSectionButton,
  BrandPreloader,
  findWorkBySlug,
  MagneticButton,
  NotFoundView,
  PartnersMarquee,
  SectionShareButton,
  SubscribePopup,
  TiltCard,
  workToSlug,
} from './components/SiteEnhancementsPack';

const ATTACH_LABELS = {
  hy: { mockup: 'Կցված է պատի նախադիտում', portrait: 'Կցված է դիմանկարի հղման լուսանկար' },
  en: { mockup: 'Wall mockup attached', portrait: 'Portrait reference photo attached' },
  ru: { mockup: 'Прикреплено превью стены', portrait: 'Прикреплено фото-референс портрета' },
} as const;

type ThemeMode = 'dark' | 'light';

export default function App() {
  const [lang, setLang] = useState<Lang>('hy');
  const [currency, setCurrency] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem('ra_currency');
      return saved === 'USD' || saved === 'EUR' ? saved : 'AMD';
    } catch {
      return 'AMD';
    }
  });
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
  const [authReady, setAuthReady] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginErr, setLoginErr] = useState('');
  const [adminOpen, setAdminOpen] = useState(false);
  const [refreshToken, setRefreshToken] = useState(0);
  const [remoteWorks, setRemoteWorks] = useState<WorkItem[]>([]);

  const [fontScale, setFontScale] = useState<'normal' | 'lg' | 'xl'>(() => {
    try {
      const saved = localStorage.getItem('ra_font_scale');
      return saved === 'lg' || saved === 'xl' ? saved : 'normal';
    } catch {
      return 'normal';
    }
  });
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ra_reduced_motion') === '1';
    } catch {
      return false;
    }
  });
  const [spotlight, setSpotlight] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ra_spotlight') === '1';
    } catch {
      return false;
    }
  });
  const [snow, setSnow] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ra_snow') === '1';
    } catch {
      return false;
    }
  });
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [compareOpen, setCompareOpen] = useState(false);
  const [recentIds, setRecentIds] = useState<number[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('ra_recent_works') || '[]');
      return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number').slice(0, 4) : [];
    } catch {
      return [];
    }
  });
  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('ra_favorites') || '[]');
      return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : [];
    } catch {
      return [];
    }
  });
  const [likedIds, setLikedIds] = useState<number[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('ra_liked_works') || '[]');
      return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : [];
    } catch {
      return [];
    }
  });
  const [likeCounts, setLikeCounts] = useState<Record<number, number>>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem('ra_like_counts') || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });
  const [mockupExternalWork, setMockupExternalWork] = useState<{ id: number; nonce: number } | null>(null);
  const [frameExternalPortrait, setFrameExternalPortrait] = useState<{ src: string; nonce: number } | null>(null);
  const [calcExternalDims, setCalcExternalDims] = useState<{ w: number; h: number; nonce: number } | null>(null);
  const [playVideoSignal, setPlayVideoSignal] = useState(0);

  const [categoryFilter, setCategoryFilter] = useState<'all' | 'mural' | 'drawing' | 'favorites' | 'video'>('all');
  const [yearFilter, setYearFilter] = useState<'all' | '2026' | '2024' | '2023'>('all');
  const [worksLayout, setWorksLayout] = useState<'bento' | 'list'>('bento');
  const [searchOpen, setSearchOpen] = useState(false);
  const [lightboxWork, setLightboxWork] = useState<WorkItem | null>(null);
  const [slideshowActive, setSlideshowActive] = useState(false);
  const [activeNavHref, setActiveNavHref] = useState('#works');
  const [heroScrollY, setHeroScrollY] = useState(0);
  const [isNotFound, setIsNotFound] = useState(false);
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
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-motion', reducedMotion ? 'reduced' : 'full');
    try {
      localStorage.setItem('ra_reduced_motion', reducedMotion ? '1' : '0');
    } catch {
      // ignore storage quota errors
    }
  }, [reducedMotion]);

  useEffect(() => {
    document.documentElement.setAttribute('data-spotlight', spotlight ? 'true' : 'false');
    try {
      localStorage.setItem('ra_spotlight', spotlight ? '1' : '0');
    } catch {
      // ignore storage quota errors
    }
  }, [spotlight]);

  useEffect(() => {
    try {
      localStorage.setItem('ra_snow', snow ? '1' : '0');
    } catch {
      // ignore storage quota errors
    }
  }, [snow]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('ra_theme', theme);
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('ra_currency', currency);
    } catch {
      // ignore storage quota errors
    }
  }, [currency]);

  useEffect(() => {
    const pct = fontScale === 'xl' ? '114%' : fontScale === 'lg' ? '107%' : '100%';
    document.documentElement.style.fontSize = pct;
    try {
      localStorage.setItem('ra_font_scale', fontScale);
    } catch {
      // ignore storage quota errors
    }
  }, [fontScale]);

  useEffect(() => {
    if (!lightboxWork) return;
    setRecentIds((prev) => {
      const next = [lightboxWork.id, ...prev.filter((id) => id !== lightboxWork.id)].slice(0, 4);
      try {
        localStorage.setItem('ra_recent_works', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
    try {
      const views = JSON.parse(localStorage.getItem('ra_work_views') || '{}') as Record<string, number>;
      views[String(lightboxWork.id)] = (Number(views[String(lightboxWork.id)]) || 0) + 1;
      localStorage.setItem('ra_work_views', JSON.stringify(views));
    } catch {
      // ignore storage quota errors
    }
  }, [lightboxWork]);

  useEffect(() => {
    let active = true;
    getDoc(doc(db, 'siteSettings', 'queue'))
      .then((snap) => {
        if (!active || !snap.exists()) return;
        const d = snap.data();
        setSiteSettings({
          queueTone: d.queueTone === 'open' || d.queueTone === 'full' ? d.queueTone : 'limited',
          queueHy: typeof d.queueHy === 'string' && d.queueHy ? d.queueHy : DEFAULT_SITE_SETTINGS.queueHy,
          queueEn: typeof d.queueEn === 'string' && d.queueEn ? d.queueEn : DEFAULT_SITE_SETTINGS.queueEn,
          queueRu: typeof d.queueRu === 'string' && d.queueRu ? d.queueRu : DEFAULT_SITE_SETTINGS.queueRu,
          promoCode: typeof d.promoCode === 'string' ? d.promoCode : DEFAULT_SITE_SETTINGS.promoCode,
          promoPercent:
            typeof d.promoPercent === 'number' ? d.promoPercent : DEFAULT_SITE_SETTINGS.promoPercent,
          privateMode: Boolean(d.privateMode),
        });
      })
      .catch(() => {
        // keep defaults silently when offline
      });
    return () => {
      active = false;
    };
  }, [refreshToken]);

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
            streetLabel: String(data.location || 'Armenia'),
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
    const navIds = ['works', 'map', 'mockup', 'calculator', 'client-hub', 'calendar'];
    const onScroll = () => {
      const y = window.scrollY || 0;
      setScrolled(y > 20);
      setShowBackTop(y > 480);
      if (y < 900) setHeroScrollY(y);
      let active = '#works';
      const probe = y + window.innerHeight * 0.35;
      for (const id of navIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= probe) {
          active = `#${id}`;
        }
      }
      setActiveNavHref(active);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  useEffect(() => {
    const applyHash = () => {
      const match = window.location.hash.match(/^#work-(\d+)$/);
      if (!match) return;
      const id = Number(match[1]);
      const foundWork = WORKS.find((w) => w.id === id);
      if (foundWork) {
        setLightboxWork(foundWork);
      }
      if (PIN_COORDS[id]) {
        setSelectedMapWorkId(id);
      }
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  const allWorks = useMemo(() => [...remoteWorks, ...WORKS], [remoteWorks]);

  // Real /work/:slug & custom 404 route handling
  useEffect(() => {
    const syncPath = () => {
      const path = window.location.pathname || '/';
      if (path === '/' || path === '/index.html') {
        setIsNotFound(false);
        setLightboxWork(null);
        setSlideshowActive(false);
        return;
      }
      const workMatch = path.match(/^\/work\/([^/]+)\/?$/);
      if (workMatch) {
        const found = findWorkBySlug(allWorks, workMatch[1]);
        if (found) {
          setIsNotFound(false);
          setLightboxWork(found);
          return;
        }
      }
      setIsNotFound(true);
    };
    syncPath();
    window.addEventListener('popstate', syncPath);
    return () => window.removeEventListener('popstate', syncPath);
  }, [allWorks]);

  const openWorkModal = (work: WorkItem) => {
    setLightboxWork(work);
    try {
      window.history.pushState({}, '', `/work/${workToSlug(work)}`);
    } catch {
      // ignore if restricted
    }
  };

  const closeWorkModal = () => {
    setLightboxWork(null);
    setSlideshowActive(false);
    try {
      if (window.location.pathname.startsWith('/work/')) {
        window.history.pushState({}, '', '/');
      }
    } catch {
      // ignore
    }
  };

  const filteredWorks = useMemo(
    () =>
      allWorks.filter((w) => {
        const catOk =
          categoryFilter === 'all'
            ? true
            : categoryFilter === 'favorites'
            ? favorites.includes(w.id)
            : categoryFilter === 'video'
            ? w.id === 2
            : w.category === categoryFilter;
        return catOk && (yearFilter === 'all' || w.year === yearFilter);
      }),
    [allWorks, categoryFilter, yearFilter, favorites]
  );

  // Automatic Slideshow timer when active
  useEffect(() => {
    if (!slideshowActive || !lightboxWork || filteredWorks.length < 2) return;
    const timer = window.setInterval(() => {
      setLightboxWork((prev) => {
        if (!prev) return null;
        const idx = filteredWorks.findIndex((w) => w.id === prev.id);
        const nextIdx = idx === -1 ? 0 : (idx + 1) % filteredWorks.length;
        return filteredWorks[nextIdx];
      });
    }, 3500);
    return () => window.clearInterval(timer);
  }, [slideshowActive, lightboxWork, filteredWorks]);

  const relatedWorks = useMemo(() => {
    if (!lightboxWork) return [];
    return allWorks
      .filter((w) => w.id !== lightboxWork.id && w.category === lightboxWork.category)
      .slice(0, 3);
  }, [allWorks, lightboxWork]);

  const toggleFavorite = (workId: number) => {
    setFavorites((prev) => {
      const adding = !prev.includes(workId);
      const next = adding ? [...prev, workId] : prev.filter((id) => id !== workId);
      try {
        localStorage.setItem('ra_favorites', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      emitToast(
        adding
          ? lang === 'hy'
            ? 'Ավելացվեց ընտրյալների մեջ'
            : lang === 'ru'
            ? 'Добавлено в избранное'
            : 'Saved to favorites'
          : lang === 'hy'
          ? 'Հեռացվեց ընտրյալներից'
          : lang === 'ru'
          ? 'Удалено из избранного'
          : 'Removed from favorites'
      );
      return next;
    });
  };

  const toggleLike = (workId: number) => {
    const alreadyLiked = likedIds.includes(workId);
    const nextLiked = alreadyLiked
      ? likedIds.filter((id) => id !== workId)
      : [...likedIds, workId];
    setLikedIds(nextLiked);
    setLikeCounts((prev) => {
      const current = typeof prev[workId] === 'number' ? prev[workId] : 0;
      const nextCounts = { ...prev, [workId]: Math.max(0, current + (alreadyLiked ? -1 : 1)) };
      try {
        localStorage.setItem('ra_liked_works', JSON.stringify(nextLiked));
        localStorage.setItem('ra_like_counts', JSON.stringify(nextCounts));
      } catch {
        // ignore storage errors
      }
      return nextCounts;
    });
    if (!alreadyLiked) {
      emitToast(
        lang === 'hy' ? 'Շնորհակալություն գնահատման համար' : lang === 'ru' ? 'Спасибо за оценку' : 'Thanks for liking'
      );
    }
  };

  const copyWorkLink = async (workId: number) => {
    const found = allWorks.find((w) => w.id === workId);
    const url = found
      ? `${window.location.origin}/work/${workToSlug(found)}`
      : `${window.location.origin}/#work-${workId}`;
    try {
      await navigator.clipboard.writeText(url);
      emitToast(lang === 'hy' ? 'Հղումը պատճենվեց' : lang === 'ru' ? 'Ссылка скопирована' : 'Link copied');
    } catch {
      emitToast(url);
    }
  };

  const handlePreviewOnWall = (workId: number) => {
    closeWorkModal();
    setMockupExternalWork({ id: workId, nonce: Date.now() });
    setTimeout(() => {
      document.getElementById('mockup')?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  const handlePreviewInFrame = (imgSrc: string) => {
    closeWorkModal();
    setFrameExternalPortrait({ src: imgSrc, nonce: Date.now() });
    setTimeout(() => {
      document.getElementById('frame-preview')?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  const handleApplyScaleSize = (w: number, h: number) => {
    setCalcExternalDims({ w, h, nonce: Date.now() });
    document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleWatchMuralVideo = () => {
    closeWorkModal();
    setPlayVideoSignal((n) => n + 1);
  };

  const handleStepLightbox = (dir: number) => {
    if (!lightboxWork || filteredWorks.length === 0) return;
    const idx = filteredWorks.findIndex((w) => w.id === lightboxWork.id);
    const nextIdx = idx === -1 ? 0 : (idx + dir + filteredWorks.length) % filteredWorks.length;
    setLightboxWork(filteredWorks[nextIdx]);
  };

  const handleShowOnMap = (workId: number) => {
    closeWorkModal();
    setSelectedMapWorkId(workId);
    document.getElementById('map')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendPreset = (type: string, text: string) => {
    setPresetTopic(type);
    setPresetMessage(text);
    try {
      const prev = JSON.parse(localStorage.getItem('ra_client_history') || '[]');
      const list = Array.isArray(prev) ? prev : [];
      const snippet = text.trim().slice(0, 80) || type;
      const entry = {
        id: `REQ-${String(Date.now()).slice(-4)}`,
        title: snippet,
        date: new Date().toISOString().slice(0, 10),
        status: lang === 'hy' ? 'Պատրաստ է ուղարկելու' : lang === 'ru' ? 'Готово к отправке' : 'Prepared',
      };
      localStorage.setItem('ra_client_history', JSON.stringify([entry, ...list].slice(0, 12)));
    } catch {
      // ignore storage quota errors
    }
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
    { href: '#map', label: t.navMap },
    { href: '#mockup', label: lang === 'hy' ? 'Նախադիտում' : lang === 'ru' ? 'Примерка' : 'Preview' },
    { href: '#calculator', label: lang === 'hy' ? 'Գներ' : lang === 'ru' ? 'Цены' : 'Pricing' },
    { href: '#client-hub', label: lang === 'hy' ? 'Վճարում' : lang === 'ru' ? 'Оплата' : 'Payments' },
    { href: '#calendar', label: lang === 'hy' ? 'Օրացույց' : lang === 'ru' ? 'График' : 'Schedule' },
  ];

  const openPolicy = (kind: 'privacy' | 'terms' | 'refund') => {
    window.dispatchEvent(new CustomEvent('ra-open-policy', { detail: kind }));
  };

  const handleOwnerLogin = async () => {
    setLoginBusy(true);
    setLoginErr('');
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (!isAdminUser(res.user)) {
        setLoginErr(
          lang === 'hy'
            ? 'Այս հաշիվը սեփականատիրոջը չէ։ Մուտք գործեք rafayelatayan2@gmail.com-ով։'
            : lang === 'ru'
            ? 'Этот аккаунт не является аккаунтом владельца.'
            : 'This Google account is not authorized as the owner.'
        );
      }
    } catch {
      setLoginErr(
        lang === 'hy'
          ? 'Մուտքը չստացվեց։ Կրկին փորձեք։'
          : lang === 'ru'
          ? 'Не удалось войти. Попробуйте снова.'
          : 'Sign-in could not be completed. Please try again.'
      );
    } finally {
      setLoginBusy(false);
    }
  };

  if (siteSettings.privateMode && (!authReady || !isAdminUser(user))) {
    return (
      <div className="relative min-h-screen flex items-center justify-center px-5 text-[#f4f2ed]">
        <div className="gallery-backdrop" aria-hidden="true" />
        <div className="gallery-grain" aria-hidden="true" />
        <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#d9a13b]/40 bg-[#0d172a]/92 backdrop-blur-md p-8 text-center space-y-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
          <div className="mx-auto w-12 h-12 rounded-2xl border border-[#ecc474]/45 bg-[#d9a13b]/15 flex items-center justify-center text-[#ecc474]">
            <Shield className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <p className="font-decorative text-lg font-bold tracking-wider text-gold-blue">
              RAFAYEL ATAYAN
            </p>
            <h1 className="font-display text-xl font-semibold text-[#f4f2ed]">
              {lang === 'hy' ? 'Կայքը փակ ռեժիմում է' : lang === 'ru' ? 'Сайт в приватном режиме' : 'Private Studio Mode'}
            </h1>
            <p className="text-xs text-[#a6b0c3] leading-relaxed">
              {lang === 'hy'
                ? 'Այս պահին կայքը հասանելի է միայն հեղինակին՝ խմբագրման և ստուգման համար։'
                : lang === 'ru'
                ? 'Сейчас сайт доступен только владельцу для редактирования.'
                : 'This portfolio is currently visible only to the owner for private review and editing.'}
            </p>
          </div>
          {authReady && (
            <button
              type="button"
              disabled={loginBusy}
              onClick={handleOwnerLogin}
              className="w-full h-11 rounded-xl bg-[#d9a13b] text-[#070b14] text-sm font-semibold disabled:opacity-60"
            >
              {loginBusy
                ? '...'
                : lang === 'hy'
                ? 'Մուտք Google-ով (Սեփականատեր)'
                : lang === 'ru'
                ? 'Войти через Google (Владелец)'
                : 'Owner Sign In with Google'}
            </button>
          )}
          {loginErr && <p className="text-xs text-rose-300">{loginErr}</p>}
        </div>
      </div>
    );
  }

  if (isNotFound) {
    return (
      <NotFoundView
        lang={lang}
        onGoHome={() => {
          setIsNotFound(false);
          try {
            window.history.pushState({}, '', '/');
          } catch {
            // ignore
          }
        }}
      />
    );
  }

  return (
    <div className="relative min-h-screen text-[#f4f2ed] pb-20 lg:pb-0 print:pb-0">
      {/* Lapis Lazuli Blue & Antique Gold Gallery Backdrop */}
      <div className="gallery-backdrop" aria-hidden="true" />
      <div className="gallery-grain" aria-hidden="true" />
      <div className="gallery-plinth-lines" aria-hidden="true" />
      <BrandPreloader reducedMotion={reducedMotion} />
      <ScrollProgressBar />
      <CursorSpotlight enabled={!reducedMotion} />
      <SubtleSnowOverlay enabled={snow && !reducedMotion} />
      <SectionDotsNav lang={lang} />
      <ToastHost />

      {/* Top Bar Contract: single row, 3 clean zones */}
      <header
        className={`sticky top-0 z-40 transition-colors duration-200 ${
          scrolled
            ? 'bg-[#070d19]/92 backdrop-blur-md border-b border-[#6fa3e6]/20'
            : 'bg-[#070d19]/55 backdrop-blur-sm border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-[72px] flex items-center justify-between gap-3 xl:gap-5">
          {/* Zone 1: Brand wordmark (full name always visible on mobile) */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          >
            <BrandMark className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
            <span className="font-decorative text-[13px] sm:text-[15px] xl:text-[17px] font-bold tracking-[0.04em] sm:tracking-wider text-gold-blue brand-glow group-hover:brightness-110 transition-all whitespace-nowrap">
              RAFAYEL ATAYAN
            </span>
          </a>

          {/* Zone 2: Essential single-line nav links right beside brand */}
          <nav className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-[12.5px] font-medium text-[#a6b0c3]">
            {navItems.map((item) => {
              const isActive = activeNavHref === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#ecc474] font-semibold'
                      : 'hover:text-[#ecc474]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Compact controls — keep mobile top bar spacious so brand never truncates */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search site"
              title={lang === 'hy' ? 'Որոնել (Ctrl+K)' : lang === 'ru' ? 'Поиск (Ctrl+K)' : 'Search (Ctrl+K)'}
              className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#0d172a] border border-[#6fa3e6]/22 text-[#ecc474] hover:border-[#d9a13b]/60 transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
            <div className="hidden sm:flex">
              <PWAInstallButton lang={lang} compact />
            </div>
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Day mode' : 'Night mode'}
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0d172a] border border-[#6fa3e6]/22 text-[#ecc474] hover:border-[#d9a13b]/60 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() =>
                setFontScale((prev) => (prev === 'normal' ? 'lg' : prev === 'lg' ? 'xl' : 'normal'))
              }
              title={lang === 'hy' ? 'Տեքստի չափս' : lang === 'ru' ? 'Размер текста' : 'Text size'}
              aria-label="Text size"
              className="hidden sm:inline-flex items-center justify-center h-9 px-2 rounded-lg bg-[#0d172a] border border-[#6fa3e6]/22 text-[11px] font-semibold text-[#ecc474] hover:border-[#d9a13b]/60 transition-colors shrink-0"
            >
              {fontScale === 'normal' ? 'A' : fontScale === 'lg' ? 'A+' : 'A++'}
            </button>

            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as Currency)}
              className="hidden sm:block h-9 px-2 rounded-lg bg-[#0d172a] border border-[#6fa3e6]/22 text-[11px] font-semibold text-[#ecc474] focus:outline-none focus:border-[#d9a13b] cursor-pointer"
            >
              <option value="AMD">֏ AMD</option>
              <option value="USD">$ USD</option>
              <option value="EUR">€ EUR</option>
            </select>

            <div className="hidden sm:inline-flex items-center rounded-lg bg-[#0d172a] border border-[#6fa3e6]/20 p-0.5">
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
              className="hidden sm:inline-flex items-center h-9 px-3.5 xl:px-4 rounded-lg bg-[#d9a13b] text-[#070b14] text-xs font-semibold hover:bg-[#ecc474] transition-colors whitespace-nowrap shrink-0"
            >
              {t.navCta}
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg border border-[#6fa3e6]/28 text-[#f4f2ed] hover:border-[#d9a13b]/60"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="lg:hidden max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-[#6fa3e6]/18 bg-[#091224]/98 backdrop-blur-md px-5 py-4 space-y-1">
            <div className="flex items-center justify-between gap-2 pb-3 mb-2 border-b border-[#6fa3e6]/16">
              <div className="inline-flex flex-1 items-center rounded-lg bg-[#0d172a] border border-[#6fa3e6]/22 p-0.5">
                {(['hy', 'en', 'ru'] as Lang[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      lang === code
                        ? 'bg-[#d9a13b] text-[#070b14]'
                        : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                    }`}
                  >
                    {code === 'hy' ? 'ՀԱՅ' : code === 'en' ? 'ENG' : 'РУС'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0d172a] border border-[#6fa3e6]/22 text-[#ecc474]"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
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
            <a href="#mockup" onClick={() => setMenuOpen(false)} className="block py-2.5 text-sm font-medium text-[#d6dce8] hover:text-[#ecc474]">
              {lang === 'hy' ? 'Պատի նախադիտում' : lang === 'ru' ? 'Примерка на стену' : 'Wall Mockup'}
            </a>
            <a href="#calculator" onClick={() => setMenuOpen(false)} className="block py-2.5 text-sm font-medium text-[#d6dce8] hover:text-[#ecc474]">
              {lang === 'hy' ? 'Գների հաշվիչ' : lang === 'ru' ? 'Калькулятор цен' : 'Price Calculator'}
            </a>
            <a href="#frame-preview" onClick={() => setMenuOpen(false)} className="block py-2.5 text-sm font-medium text-[#d6dce8] hover:text-[#ecc474]">
              {lang === 'hy' ? 'Շրջանակով նախադիտում' : lang === 'ru' ? 'Портрет в раме' : 'Frame Preview'}
            </a>
            <a href="#gift-card" onClick={() => setMenuOpen(false)} className="block py-2.5 text-sm font-medium text-[#d6dce8] hover:text-[#ecc474]">
              {lang === 'hy' ? 'Նվեր-վկայագիր' : lang === 'ru' ? 'Подарочная карта' : 'Gift Card'}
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
            <a href="#faq" onClick={() => setMenuOpen(false)} className="block py-2.5 text-sm font-medium text-[#d6dce8] hover:text-[#ecc474]">
              FAQ
            </a>
            <div className="flex items-center gap-2 pt-2">
              {(['AMD', 'USD', 'EUR'] as Currency[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    currency === code
                      ? 'bg-[#d9a13b] text-[#070b14] border-[#d9a13b]'
                      : 'bg-[#0d172a] text-[#a6b0c3] border-[#6fa3e6]/20'
                  }`}
                >
                  {code === 'AMD' ? '֏ AMD' : code === 'USD' ? '$ USD' : '€ EUR'}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-1">
              {(['normal', 'lg', 'xl'] as const).map((fs) => (
                <button
                  key={fs}
                  type="button"
                  onClick={() => setFontScale(fs)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    fontScale === fs
                      ? 'bg-[#d9a13b] text-[#fff8eb] border-[#d9a13b]'
                      : 'bg-[#0d172a] text-[#a6b0c3] border-[#6fa3e6]/20'
                  }`}
                >
                  {fs === 'normal' ? 'A' : fs === 'lg' ? 'A+' : 'A++'}
                </button>
              ))}
            </div>
            <div className="pt-2">
              <PWAInstallButton lang={lang} />
            </div>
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

      <main id="top" className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        {/* Reversed Editorial Hero Cover: Sculpture Showcase LEFT, Narrative RIGHT */}
        <section className="pt-6 pb-10 md:pt-8 md:pb-12 grid grid-cols-1 lg:grid-cols-[0.68fr_1.32fr] gap-8 lg:gap-12 items-center">
          <div className="order-2 lg:order-2 space-y-5 lg:pl-2">
            <div className="flex flex-wrap items-center gap-3">
              <p className="inline-flex items-center gap-2.5 text-xs font-medium tracking-[0.14em] uppercase text-[#7fb0f0]">
                <span className="w-8 h-px bg-gradient-to-r from-[#d9a13b] to-[#6fa3e6]" />
                {t.heroTag}
              </p>
              <a
                href="#calendar"
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[11px] font-medium transition-opacity hover:opacity-90 ${
                  siteSettings.queueTone === 'open'
                    ? 'border-emerald-400/40 bg-emerald-500/12 text-emerald-200'
                    : siteSettings.queueTone === 'full'
                    ? 'border-rose-400/40 bg-rose-500/12 text-rose-200'
                    : 'border-[#ecc474]/45 bg-[#d9a13b]/14 text-[#f6e4b8]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    siteSettings.queueTone === 'open'
                      ? 'bg-emerald-400'
                      : siteSettings.queueTone === 'full'
                      ? 'bg-rose-400'
                      : 'bg-[#ecc474]'
                  }`}
                />
                {getQueueLabel(siteSettings, lang)}
              </a>
            </div>
            <h1 className="font-display hero-glow text-3xl sm:text-5xl lg:text-[3.35rem] font-semibold leading-[1.12] tracking-tight text-[#f4f2ed] max-w-2xl [text-wrap:balance]">
              {t.heroTitle}
            </h1>
            <p className="text-[15px] sm:text-base text-[#a6b0c3] leading-relaxed max-w-xl">
              {t.heroDesc}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <MagneticButton disabled={reducedMotion}>
                <a
                  href="#works"
                  className="inline-flex items-center justify-center h-11 px-6 rounded-lg bg-[#d9a13b] text-[#070b14] text-sm font-semibold hover:bg-[#ecc474] transition-colors whitespace-nowrap shadow-[0_10px_28px_-10px_rgba(217,161,59,0.55)]"
                >
                  {t.heroBtn1}
                </a>
              </MagneticButton>
              <MagneticButton disabled={reducedMotion}>
                <a
                  href="#portrait-helper"
                  className="inline-flex items-center justify-center h-11 px-5 rounded-lg border border-[#6fa3e6]/40 bg-[#142749]/45 text-sm font-medium text-[#e6e9ef] hover:border-[#d9a13b]/70 hover:text-[#ecc474] transition-colors whitespace-nowrap"
                >
                  {t.optPortrait}
                </a>
              </MagneticButton>
              <a
                href="#calendar"
                className="inline-flex items-center gap-1.5 justify-center h-11 px-3.5 rounded-lg border border-[#ecc474]/35 bg-[#0d172a]/70 text-xs font-medium text-[#ecc474] hover:border-[#ecc474] transition-colors whitespace-nowrap"
              >
                <Calendar className="w-3.5 h-3.5" />
                {lang === 'hy' ? 'Հաջորդ ազատ ժամը' : lang === 'ru' ? 'Ближайшая дата' : 'Next Open Slot'}
              </a>
              <a
                href="#calculator"
                className="inline-flex items-center justify-center h-11 px-3 text-sm font-medium text-[#7fb0f0] hover:text-[#ecc474] transition-colors whitespace-nowrap"
              >
                {t.heroBtnCalc}
              </a>
            </div>
          </div>

          <div
            className="order-1 lg:order-1 transition-transform duration-150 ease-out"
            style={{
              transform: reducedMotion ? 'none' : `translate3d(0, ${(heroScrollY * 0.045).toFixed(1)}px, 0)`,
            }}
          >
            <HeroShowcase
              alt="Rafayel Atayan — Lapis & Gold Mural"
              label={WORKS[0][lang].shortLabel}
              sublabel={WORKS[0][lang].metaRight}
              flipHint={t.flipHint}
              backMeta={t.backMeta}
              backQuote={t.backQuote}
              backBtn={t.backBtn}
            />
          </div>
        </section>

        {/* Hairline-Divided Metrics Ledger */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 py-8 border-y border-[#6fa3e6]/16 md:divide-x md:divide-[#6fa3e6]/16">
          <div className="md:pr-8">
            <h3 className="text-xl font-semibold text-gold-blue">{t.stat1Title}</h3>
            <p className="mt-1.5 text-sm text-[#a6b0c3] leading-relaxed">{t.stat1}</p>
          </div>
          <div className="md:px-8">
            <h3 className="text-xl font-semibold text-gold-blue tabular-nums">{t.stat2Title}</h3>
            <p className="mt-1.5 text-sm text-[#a6b0c3] leading-relaxed">{t.stat2}</p>
          </div>
          <div className="md:pl-8">
            <h3 className="text-xl font-semibold text-gold-blue">{t.stat3Title}</h3>
            <p className="mt-1.5 text-sm text-[#a6b0c3] leading-relaxed">{t.stat3}</p>
          </div>
        </section>

        {/* Editorial Marquee */}
        <div
          className="overflow-hidden py-6 border-b border-[#6fa3e6]/12 select-none"
          aria-hidden="true"
        >
          <div className="marquee-track font-decorative text-lg sm:text-2xl tracking-[0.18em] text-[#7fb0f0]/30">
            <span>RAFAYEL ATAYAN</span><span className="text-[#d9a13b]/55">·</span>
            <span>MURALIST</span><span className="text-[#d9a13b]/55">·</span>
            <span>YEREVAN</span><span className="text-[#d9a13b]/55">·</span>
            <span>STIPPLING</span><span className="text-[#d9a13b]/55">·</span>
            <span>WORLDWIDE</span><span className="text-[#d9a13b]/55">·</span>
            <span>RAFAYEL ATAYAN</span><span className="text-[#d9a13b]/55">·</span>
            <span>MURALIST</span><span className="text-[#d9a13b]/55">·</span>
            <span>ARMENIA</span><span className="text-[#d9a13b]/55">·</span>
            <span>STIPPLING</span><span className="text-[#d9a13b]/55">·</span>
            <span>WORLDWIDE</span><span className="text-[#d9a13b]/55">·</span>
          </div>
        </div>

        {/* Chapter Jump Rail */}
        <nav
          aria-label="Portfolio chapters"
          className="print:hidden py-4 border-b border-[#6fa3e6]/14 flex items-center gap-2 sm:gap-3 overflow-x-auto text-xs font-medium"
        >
          {[
            { num: '01', href: '#works', label: lang === 'hy' ? 'Պատկերասրահ' : lang === 'ru' ? 'Галерея' : 'Gallery' },
            { num: '02', href: '#map', label: lang === 'hy' ? 'Քարտեզ և մասշտաբ' : lang === 'ru' ? 'Карта и масштаб' : 'Map & Scale' },
            { num: '03', href: '#mockup', label: lang === 'hy' ? 'Փորձարկման ստուդիա' : lang === 'ru' ? 'Студия примерки' : 'Preview Studio' },
            { num: '04', href: '#calculator', label: lang === 'hy' ? 'Գներ և պատվեր' : lang === 'ru' ? 'Цены и заказ' : 'Pricing & Order' },
            { num: '05', href: '#process', label: lang === 'hy' ? 'Գործընթաց և վիդեո' : lang === 'ru' ? 'Процесс и видео' : 'Process & Videos' },
            { num: '06', href: '#contact', label: lang === 'hy' ? 'Հարցեր և կապ' : lang === 'ru' ? 'Контакты' : 'FAQ & Contact' },
          ].map((ch) => (
            <a
              key={ch.href}
              href={ch.href}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[#a6b0c3] hover:text-[#ecc474] hover:bg-[#0d172a]/70 transition-colors whitespace-nowrap shrink-0"
            >
              <span className="text-[#ecc474]/80 tabular-nums">{ch.num}</span>
              <span>{ch.label}</span>
            </a>
          ))}
        </nav>

        <PromoCountdownStrip lang={lang} siteSettings={siteSettings} />

        {/* Selected Works Gallery */}
        <section id="works" className="scroll-mt-24 py-16 md:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
                {t.worksHeading}
              </h2>
              <SectionShareButton sectionId="works" lang={lang} />
            </div>
            <div className="flex flex-col sm:items-end gap-2.5">
              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0d172a] border border-[#6fa3e6]/20 self-start sm:self-auto">
                {(['all', 'mural', 'drawing', 'video', 'favorites'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      categoryFilter === cat
                        ? 'bg-[#2d62b5] text-[#f4f2ed]'
                        : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                    }`}
                  >
                    {cat === 'favorites' ? (
                      <>
                        <Heart className={`w-3.5 h-3.5 ${favorites.length > 0 ? 'fill-rose-400 text-rose-400' : ''}`} />
                        <span>
                          {lang === 'hy' ? 'Ընտրյալներ' : lang === 'ru' ? 'Избранное' : 'Saved'}
                        </span>
                        <span className="tabular-nums opacity-85">({favorites.length})</span>
                      </>
                    ) : cat === 'video' ? (
                      <>
                        <Play className="w-3 h-3 fill-current" />
                        <span>{lang === 'hy' ? 'Վիդեոյով' : lang === 'ru' ? 'С видео' : 'With Video'}</span>
                      </>
                    ) : cat === 'all' ? (
                      t.fAll
                    ) : cat === 'mural' ? (
                      t.fMural
                    ) : (
                      t.fDrawing
                    )}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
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
                <button
                  type="button"
                  onClick={() => {
                    const pool = filteredWorks.length > 0 ? filteredWorks : allWorks;
                    if (pool.length === 0) return;
                    openWorkModal(pool[0]);
                    setSlideshowActive(true);
                  }}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#ecc474]/40 bg-[#0d172a] text-xs font-medium text-[#ecc474] hover:border-[#ecc474] transition-colors whitespace-nowrap"
                >
                  <Play className="w-3 h-3 fill-current" />
                  {lang === 'hy' ? 'Սլայդշոու' : lang === 'ru' ? 'Слайдшоу' : 'Slideshow'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const pool = filteredWorks.length > 0 ? filteredWorks : allWorks;
                    if (pool.length === 0) return;
                    const pick = pool[Math.floor(Math.random() * pool.length)];
                    openWorkModal(pick);
                  }}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#6fa3e6]/28 bg-[#0d172a] text-xs font-medium text-[#ecc474] hover:border-[#d9a13b]/60 transition-colors whitespace-nowrap"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  {lang === 'hy' ? 'Պատահական' : lang === 'ru' ? 'Случайная' : 'Random'}
                </button>
                <button
                  type="button"
                  onClick={() => setCompareOpen(true)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#6fa3e6]/28 bg-[#0d172a] text-xs font-medium text-[#7fb0f0] hover:border-[#d9a13b]/60 transition-colors whitespace-nowrap"
                >
                  <Columns2 className="w-3.5 h-3.5" />
                  {lang === 'hy' ? 'Համեմատել' : lang === 'ru' ? 'Сравнить' : 'Compare'}
                </button>
                <div className="print:hidden inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#0d172a] border border-[#6fa3e6]/22">
                  <button
                    type="button"
                    onClick={() => setWorksLayout('bento')}
                    aria-label="Magazine Bento view"
                    aria-pressed={worksLayout === 'bento'}
                    title={lang === 'hy' ? 'Ցանցային տեսք' : lang === 'ru' ? 'Сетка' : 'Bento Grid'}
                    className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${
                      worksLayout === 'bento'
                        ? 'bg-[#2d62b5] text-[#f4f2ed]'
                        : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setWorksLayout('list')}
                    aria-label="Catalog list view"
                    aria-pressed={worksLayout === 'list'}
                    title={lang === 'hy' ? 'Ցուցակի տեսք' : lang === 'ru' ? 'Список' : 'List View'}
                    className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${
                      worksLayout === 'list'
                        ? 'bg-[#2d62b5] text-[#f4f2ed]'
                        : 'text-[#a6b0c3] hover:text-[#f4f2ed]'
                    }`}
                  >
                    <Rows3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {recentIds.length > 0 && (
            <div className="mb-8 flex flex-wrap items-center gap-2.5 text-xs">
              <span className="text-[#8f9cb5] font-medium whitespace-nowrap">
                {lang === 'hy' ? 'Վերջերս դիտված․' : lang === 'ru' ? 'Недавно просмотрено:' : 'Recently viewed:'}
              </span>
              {recentIds
                .map((id) => allWorks.find((w) => w.id === id))
                .filter((w): w is WorkItem => Boolean(w))
                .map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setLightboxWork(w)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#6fa3e6]/20 bg-[#0d172a]/80 text-[#d6dce8] hover:border-[#d9a13b]/55 hover:text-[#ecc474] transition-colors"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ecc474]" />
                    <span className="max-w-[160px] truncate">{w[lang].shortLabel}</span>
                  </button>
                ))}
            </div>
          )}

          {categoryFilter === 'favorites' && favorites.length > 0 && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/35 bg-[#0d172a]/85 px-4 py-3 text-xs">
              <span className="text-[#e6e9ef]">
                {lang === 'hy'
                  ? `Պահպանված է ${favorites.length} աշխատանք՝ ընտրյալների մեջ։`
                  : lang === 'ru'
                  ? `Сохранено работ в избранном: ${favorites.length}.`
                  : `${favorites.length} saved artwork(s) in your favorites.`}
              </span>
              <button
                type="button"
                onClick={() => {
                  const names = favorites
                    .map((id) => allWorks.find((w) => w.id === id))
                    .filter((w): w is WorkItem => Boolean(w))
                    .map((w) => `«${w[lang].shortLabel}» (${w.year})`)
                    .join(', ');
                  const msg =
                    lang === 'hy'
                      ? `Ինձ դուր են գալիս հետևյալ աշխատանքները՝ ${names}։ Ուզում եմ քննարկել նմանատիպ պատվեր․ `
                      : lang === 'ru'
                      ? `Мне нравятся следующие работы: ${names}. Хочу обсудить похожий заказ: `
                      : `I saved these artworks: ${names}. I'd like to discuss a similar commission: `;
                  handleSendPreset('general', msg);
                }}
                className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#d9a13b] text-[#fff8eb] font-semibold transition-colors whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                {lang === 'hy'
                  ? 'Ուղարկել ընտրյալները պատվերին'
                  : lang === 'ru'
                  ? 'Отправить в заказ'
                  : 'Send Favorites to Order'}
              </button>
            </div>
          )}

          {filteredWorks.length === 0 ? (
            <div className="py-16 px-6 text-center rounded-2xl border border-dashed border-[#6fa3e6]/30 text-sm text-[#a6b0c3]">
              {t.emptyFilter}
            </div>
          ) : worksLayout === 'bento' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:auto-rows-fr">
              {filteredWorks.map((work, idx) => {
                const d = work[lang];
                const isFav = favorites.includes(work.id);
                const isLiked = likedIds.includes(work.id);
                const count = likeCounts[work.id] ?? 0;
                const isLead = idx === 0 && filteredWorks.length >= 3;
                return (
                  <TiltCard
                    key={work.id}
                    disabled={reducedMotion}
                    onClick={() => openWorkModal(work)}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      toggleLike(work.id);
                    }}
                    className={`group luminous-card luminous-sheen flex flex-col rounded-2xl border border-[#6fa3e6]/22 bg-[#0d172a]/90 hover:border-[#d9a13b]/70 cursor-pointer ${
                      isLead ? 'md:col-span-2 lg:col-span-2 lg:row-span-2' : ''
                    }`}
                  >
                    <div
                      className={`relative w-full overflow-hidden bg-[#080f1d] ${
                        isLead ? 'aspect-[4/5] sm:aspect-[16/10] lg:flex-1 lg:min-h-[340px]' : work.category === 'drawing' ? 'aspect-[3/4]' : 'aspect-[4/3]'
                      }`}
                    >
                      <ArtworkImage
                        src={work.img}
                        alt={d.title}
                        label={d.shortLabel}
                        sublabel={d.streetLabel}
                        className={`w-full h-full ${work.category === 'drawing' ? 'object-contain bg-[#e9e8e6]' : 'object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]'}`}
                        variant={work.category === 'drawing' ? 'drawing' : 'mural'}
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(work.id);
                        }}
                        aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                        aria-pressed={isFav}
                        className={`print:hidden arch-keep-light absolute top-3 right-3 z-10 inline-flex items-center justify-center w-8 h-8 rounded-full backdrop-blur-md border transition-colors ${
                          isFav
                            ? 'bg-rose-500/35 border-rose-300/75 text-rose-200'
                            : 'bg-[#081020]/70 border-white/25 text-white/90 hover:border-rose-300/75 hover:text-rose-200'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          copyWorkLink(work.id);
                        }}
                        title={lang === 'hy' ? 'Պատճենել հղումը' : lang === 'ru' ? 'Копировать ссылку' : 'Copy link'}
                        aria-label="Copy link"
                        className="print:hidden arch-keep-light absolute top-3 left-3 z-10 opacity-0 group-hover:opacity-100 inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#081020]/70 border border-white/25 text-white/90 hover:border-[#ecc474]/75 hover:text-[#ecc474] backdrop-blur-md transition-all"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className={`flex flex-col gap-2.5 ${isLead ? 'p-6 sm:p-7' : 'p-5 flex-1'}`}>
                      <p className="text-xs text-[#ecc474]">
                        {d.metaLeft}
                        <span className="mx-2 text-[#6fa3e6]/45">·</span>
                        <span className="text-[#7fb0f0]">{d.streetLabel}</span>
                      </p>
                      <h3
                        className={`font-semibold text-[#f4f2ed] leading-snug ${
                          isLead ? 'font-display text-xl sm:text-2xl' : 'text-[15px]'
                        }`}
                      >
                        {d.title}
                      </h3>
                      <p className={`text-sm text-[#a6b0c3] leading-relaxed ${isLead ? 'line-clamp-4 max-w-2xl' : 'line-clamp-3'}`}>
                        {d.story[0]}
                      </p>
                      <div className="mt-auto pt-3 text-xs text-[#8f9cb5] border-t border-[#6fa3e6]/12 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const topic = work.category === 'drawing' ? 'portrait' : 'mural';
                            handleSendPreset(
                              topic,
                              lang === 'hy'
                                ? `Հարցնում եմ «${d.shortLabel}» (${work.year}) աշխատանքի նման պատվերի գինը․ `
                                : `Asking price for a piece similar to "${d.shortLabel}" (${work.year}): `
                            );
                          }}
                          className="print:hidden text-[11px] font-medium text-[#7fb0f0] hover:text-[#ecc474] transition-colors whitespace-nowrap truncate"
                        >
                          {lang === 'hy' ? 'Հարցնել գինը' : lang === 'ru' ? 'Узнать цену' : 'Ask Price'}
                        </button>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLike(work.id);
                            }}
                            aria-pressed={isLiked}
                            className={`print:hidden inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] transition-colors ${
                              isLiked
                                ? 'border-[#d9a13b]/70 bg-[#d9a13b]/18 text-[#ecc474]'
                                : 'border-[#6fa3e6]/20 text-[#a6b0c3] hover:border-[#d9a13b]/55 hover:text-[#ecc474]'
                            }`}
                          >
                            <ThumbsUp className="w-3 h-3" />
                            <span className="tabular-nums">{count}</span>
                          </button>
                          <span className="text-[#ecc474] font-medium whitespace-nowrap group-hover:translate-x-0.5 transition-transform">
                            {t.readMore}
                          </span>
                        </div>
                      </div>
                    </div>
                  </TiltCard>
                );
              })}
            </div>
          ) : (
            <div className="divide-y divide-[#6fa3e6]/16 border-y border-[#6fa3e6]/16">
              {filteredWorks.map((work, idx) => {
                const d = work[lang];
                const isFav = favorites.includes(work.id);
                const isLiked = likedIds.includes(work.id);
                const count = likeCounts[work.id] ?? 0;
                return (
                  <article
                    key={work.id}
                    onClick={() => setLightboxWork(work)}
                    className="group py-6 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-5 md:gap-8 items-center cursor-pointer hover:bg-[#0d172a]/40 -mx-3 px-3 rounded-xl transition-colors"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#080f1d] border border-[#6fa3e6]/18">
                      <ArtworkImage
                        src={work.img}
                        alt={d.title}
                        label={d.shortLabel}
                        sublabel={d.streetLabel}
                        className={`w-full h-full ${work.category === 'drawing' ? 'object-contain bg-[#e9e8e6]' : 'object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]'}`}
                        variant={work.category === 'drawing' ? 'drawing' : 'mural'}
                      />
                    </div>
                    <div className="flex flex-col gap-2 min-w-0">
                      <p className="text-xs text-[#ecc474] flex flex-wrap items-center gap-x-2">
                        <span className="tabular-nums text-[#8f9cb5]">{String(idx + 1).padStart(2, '0')}</span>
                        <span className="text-[#6fa3e6]/45">/</span>
                        <span>{d.metaLeft}</span>
                        <span className="text-[#6fa3e6]/45">·</span>
                        <span className="text-[#7fb0f0]">{d.streetLabel}</span>
                      </p>
                      <h3 className="font-display text-lg sm:text-xl font-semibold text-[#f4f2ed] group-hover:text-[#ecc474] transition-colors">
                        {d.title}
                      </h3>
                      <p className="text-sm text-[#a6b0c3] leading-relaxed line-clamp-2 max-w-3xl">
                        {d.story[0]}
                      </p>
                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#8f9cb5]">
                        <span>{d.specs.join(' · ')}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyWorkLink(work.id);
                            }}
                            aria-label="Copy link"
                            className="print:hidden inline-flex items-center justify-center w-7 h-7 rounded-md border border-[#6fa3e6]/22 text-[#a6b0c3] hover:text-[#ecc474]"
                          >
                            <Link2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(work.id);
                            }}
                            aria-pressed={isFav}
                            className={`print:hidden inline-flex items-center justify-center w-7 h-7 rounded-md border transition-colors ${
                              isFav
                                ? 'border-rose-400/70 bg-rose-500/20 text-rose-300'
                                : 'border-[#6fa3e6]/22 text-[#a6b0c3] hover:text-rose-300'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLike(work.id);
                            }}
                            aria-pressed={isLiked}
                            className={`print:hidden inline-flex items-center gap-1 h-7 px-2 rounded-md border transition-colors ${
                              isLiked
                                ? 'border-[#d9a13b]/70 bg-[#d9a13b]/18 text-[#ecc474]'
                                : 'border-[#6fa3e6]/22 text-[#a6b0c3] hover:text-[#ecc474]'
                            }`}
                          >
                            <ThumbsUp className="w-3 h-3" />
                            <span className="tabular-nums">{count}</span>
                          </button>
                          <span className="text-[#ecc474] font-medium whitespace-nowrap">
                            {t.readMore}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Creative Timeline (2023 → 2026) */}
        <CreativeTimeline lang={lang} onFilterYear={handleFilterYearFromTimeline} />

        {/* Chapter 2: Kajaran Map, Before/After Transformation & Scale */}
        <KajaranMap
          lang={lang}
          selectedWorkId={selectedMapWorkId}
          onSelectWorkId={setSelectedMapWorkId}
          onOpenLightbox={setLightboxWork}
          onSendPreset={handleSendPreset}
        />

        <OpenAirMuseum lang={lang} />

        <BeforeAfterSlider
          lang={lang}
          heading={t.baHeading}
          sub={t.baSub}
          beforeLabel={t.baBefore}
          afterLabel={t.baAfter}
        />

        <ScaleAndCoverage lang={lang} onApplySize={handleApplyScaleSize} />

        {/* Chapter 3: Interactive Preview Studios */}
        <WallMockupStudio
          lang={lang}
          externalWork={mockupExternalWork}
          onAttachMockup={handleAttachMockup}
        />

        <PortraitFramePreview
          lang={lang}
          externalPortrait={frameExternalPortrait}
          onOrderFramed={handleSendPreset}
        />

        {/* Chapter 4: Pricing, Portrait Helper, Gifts, Calendar & Tracker */}
        <CalculatorAndPricing
          lang={lang}
          currency={currency}
          siteSettings={siteSettings}
          externalDims={calcExternalDims}
          onSendPreset={handleSendPreset}
        />

        <PortraitOrderHelper
          lang={lang}
          currency={currency}
          onSendPortraitOrder={handleSendPortraitOrder}
        />

        <GiftCardGenerator lang={lang} onOrderGift={handleSendPreset} />

        <BookingCalendar lang={lang} onReserve={handleSendPreset} refreshToken={refreshToken} />

        <OrderTracker lang={lang} />

        <DiscoveryStudio
          lang={lang}
          currency={currency}
          onSendPreset={handleSendPreset}
          onAttachWallSuggestion={(photoDataUrl, note) => {
            if (photoDataUrl) {
              setAttachmentKind('mockup');
              setAttachedMockupUrl(photoDataUrl);
            }
            handleSendPreset('general', note);
          }}
        />

        <ClientStudioTools lang={lang} onSendPreset={handleSendPreset} />

        <ClientHubSection lang={lang} currency={currency} onSendPreset={handleSendPreset} />

        {/* Chapter 5: Open Hairline Materials Ledger */}
        <section id="materials" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
          <div className="mb-10 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
              {t.materialsHeading}
            </h2>
            <p className="mt-3 text-[15px] text-[#a6b0c3] leading-relaxed">{t.materialsSub}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 border-y border-[#6fa3e6]/16 divide-y md:divide-y-0 md:divide-x divide-[#6fa3e6]/16">
            {MATERIALS_DATA[lang].map((item) => (
              <article
                key={item.num}
                className="flex flex-col py-7 md:px-7 first:md:pl-0 last:md:pr-0 gap-3"
              >
                <span className="text-xs font-semibold text-[#ecc474] tabular-nums">{item.num}</span>
                <h3 className="font-display text-lg font-semibold text-[#f4f2ed]">{item.title}</h3>
                <p className="text-sm text-[#a6b0c3] leading-relaxed">{item.desc}</p>
                <p className="mt-auto pt-3 text-xs text-[#7fb0f0]">
                  {item.meta}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Sticky-Header Editorial Process Ledger & Reels */}
        <section id="process" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
          <div className="grid grid-cols-1 lg:grid-cols-[0.38fr_0.62fr] gap-10 lg:gap-14 items-start mb-12">
            <div className="lg:sticky lg:top-28 space-y-3">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
                {t.processHeading}
              </h2>
              <p className="text-[15px] text-[#a6b0c3] leading-relaxed">{t.processSub}</p>
            </div>
            <div className="divide-y divide-[#6fa3e6]/16 border-y border-[#6fa3e6]/16">
              {PROCESS_DATA[lang].map((item) => (
                <article
                  key={item.num}
                  className="py-6 grid grid-cols-[auto_1fr] gap-5 items-start"
                >
                  <span className="font-display text-2xl font-semibold text-[#ecc474]/85 tabular-nums leading-none pt-1">
                    {item.num}
                  </span>
                  <div className="space-y-2">
                    <h3 className="text-base sm:text-lg font-semibold text-[#f4f2ed]">{item.title}</h3>
                    <p className="text-sm text-[#a6b0c3] leading-relaxed">{item.desc}</p>
                    <p className="text-xs text-[#7fb0f0]">{item.meta}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <div id="videos" className="scroll-mt-24">
            <ProcessReelsGallery
              lang={lang}
              videoErrorText={t.videoError}
              playVideoSignal={playVideoSignal}
            />
          </div>
        </section>

        {/* Social Proof, Press & Executive Toolkit */}
        <ReviewsSection lang={lang} user={user} refreshToken={refreshToken} />

        <PressSection lang={lang} refreshToken={refreshToken} />

        <CommunityAndArchive
          lang={lang}
          onOpenLightbox={(id) => {
            const found = allWorks.find((w) => w.id === id);
            if (found) setLightboxWork(found);
          }}
        />

        <QrPlaqueGenerator lang={lang} />

        <SponsorPdfDeck lang={lang} />

        {/* Chapter 6: Sticky 2-Column Monograph FAQ Split */}
        <section id="faq" className="scroll-mt-24 py-16 md:py-20 border-t border-[#6fa3e6]/15">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-3">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f2ed]">
                {t.faqHeading}
              </h2>
              <p className="text-[15px] text-[#a6b0c3] leading-relaxed">{t.faqSub}</p>
            </div>
            <div className="lg:col-span-8 divide-y divide-[#6fa3e6]/16 border-y border-[#6fa3e6]/16">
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
          siteSettings={siteSettings}
          messageInputRef={messageInputRef}
        />

        {/* New Artwork & Open Slot Alerts */}
        <NewWorkAlertStrip lang={lang} />

        {/* Instagram Story Generator & WebP/AVIF Converter */}
        <StoryCardGenerator lang={lang} works={allWorks} />

        {/* Partners & Collaboration Marquee */}
        <PartnersMarquee
          lang={lang}
          onPartnerClick={() =>
            handleSendPreset(
              'sponsor',
              lang === 'hy'
                ? 'Համագործակցության / գործընկերության առաջարկ՝ '
                : 'Partnership inquiry: '
            )
          }
        />

        {/* Helpful Guides & Preferences Strip */}
        <QuickGuidesStrip lang={lang} />
      </main>

      <footer className="relative z-10 border-t border-[#6fa3e6]/18 bg-[#070d19]/85 backdrop-blur-sm mt-6">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#6fa3e6]/16">
            {/* Col 1: Brand & Bio */}
            <div className="lg:col-span-4 space-y-4">
              <a href="#top" className="inline-flex items-center gap-2.5 group">
                <BrandMark className="w-8 h-8 shrink-0" />
                <span className="font-decorative text-base font-bold tracking-wider text-gold-blue">
                  RAFAYEL ATAYAN
                </span>
              </a>
              <p className="text-xs text-[#a6b0c3] leading-relaxed max-w-sm">
                {lang === 'hy'
                  ? 'Մեծածավալ որմնանկարներ և կետային (stippling) մատիտային դիմանկարներ՝ Հայաստանում և ամբողջ աշխարհում։'
                  : lang === 'ru'
                  ? 'Масштабные муралы и портреты в технике stippling — в Армении и по всему миру.'
                  : 'Large-scale murals and stippling pencil portraits across Armenia and worldwide.'}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <a
                  href={CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#6fa3e6]/24 bg-[#0d172a] text-[#d6dce8] hover:border-[#d9a13b] hover:text-[#ecc474] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="0.8" className="fill-current stroke-none" />
                  </svg>
                </a>
                <a
                  href={CONTACT.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#6fa3e6]/24 bg-[#0d172a] text-[#d6dce8] hover:border-[#d9a13b] hover:text-[#ecc474] transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                    <path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.5v3h2.7V21h3.3z" />
                  </svg>
                </a>
                <a
                  href={`https://t.me/${CONTACT.tgUser}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Telegram"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#6fa3e6]/24 bg-[#0d172a] text-[#d6dce8] hover:border-[#d9a13b] hover:text-[#ecc474] transition-colors"
                >
                  <Send className="w-4 h-4" />
                </a>
                <a
                  href={`mailto:${CONTACT.email}`}
                  aria-label="Email"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#6fa3e6]/24 bg-[#0d172a] text-[#d6dce8] hover:border-[#d9a13b] hover:text-[#ecc474] transition-colors"
                >
                  <Mail className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Col 2: Explore */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#ecc474]">
                {lang === 'hy' ? 'Բաժիններ' : lang === 'ru' ? 'Навигация' : 'Explore'}
              </h3>
              <ul className="space-y-2 text-xs text-[#a6b0c3]">
                <li><a href="#works" className="hover:text-[#f4f2ed] transition-colors">{t.navWorks}</a></li>
                <li><a href="#map" className="hover:text-[#f4f2ed] transition-colors">{t.navMap}</a></li>
                <li><a href="#mockup" className="hover:text-[#f4f2ed] transition-colors">{lang === 'hy' ? 'Պատի նախադիտում' : lang === 'ru' ? 'Примерка на стену' : 'Wall Mockup'}</a></li>
                <li><a href="#frame-preview" className="hover:text-[#f4f2ed] transition-colors">{lang === 'hy' ? 'Շրջանակով դիտում' : lang === 'ru' ? 'Портрет в раме' : 'Frame Preview'}</a></li>
                <li><a href="#calculator" className="hover:text-[#f4f2ed] transition-colors">{lang === 'hy' ? 'Գների հաշվիչ' : lang === 'ru' ? 'Калькулятор цен' : 'Price Calculator'}</a></li>
              </ul>
            </div>

            {/* Col 3: Services & Clients */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#ecc474]">
                {lang === 'hy' ? 'Հաճախորդներին' : lang === 'ru' ? 'Клиентам' : 'Clients'}
              </h3>
              <ul className="space-y-2 text-xs text-[#a6b0c3]">
                <li><a href="#calendar" className="hover:text-[#f4f2ed] transition-colors">{lang === 'hy' ? 'Օրացույց' : lang === 'ru' ? 'Календарь' : 'Schedule'}</a></li>
                <li><a href="#order-tracker" className="hover:text-[#f4f2ed] transition-colors">{lang === 'hy' ? 'Պատվերի ընթացք' : lang === 'ru' ? 'Статус заказа' : 'Order Tracker'}</a></li>
                <li><a href="#client-hub" className="hover:text-[#f4f2ed] transition-colors">{lang === 'hy' ? 'Վճարումներ և PDF' : lang === 'ru' ? 'Оплата и PDF' : 'Payments & PDF'}</a></li>
                <li><a href="#community" className="hover:text-[#f4f2ed] transition-colors">{lang === 'hy' ? 'Արխիվ և օրագիր' : lang === 'ru' ? 'Архив и блог' : 'Archive & Journal'}</a></li>
                <li><a href="#faq" className="hover:text-[#f4f2ed] transition-colors">{lang === 'hy' ? 'Հաճախ տրվող հարցեր' : lang === 'ru' ? 'Частые вопросы' : 'FAQ'}</a></li>
                <li><a href="#contact" className="hover:text-[#f4f2ed] transition-colors">{t.navCta}</a></li>
              </ul>
            </div>

            {/* Col 4: Contact & Payments */}
            <div className="lg:col-span-4 space-y-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#ecc474]">
                {lang === 'hy' ? 'Կապ և վճարում' : lang === 'ru' ? 'Контакты и оплата' : 'Contact & Payments'}
              </h3>
              <div className="space-y-1.5 text-xs text-[#a6b0c3]">
                <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 hover:text-[#f4f2ed] transition-colors">
                  <Mail className="w-3.5 h-3.5 text-[#7fb0f0] shrink-0" />
                  <span>{CONTACT.email}</span>
                </a>
                <p className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#7fb0f0] shrink-0" />
                  <span>
                    {lang === 'hy'
                      ? 'Երկ–Շբթ · 10:00–20:00 (Երևան)'
                      : lang === 'ru'
                      ? 'Пн–Сб · 10:00–20:00 (GMT+4)'
                      : 'Mon–Sat · 10:00–20:00 (GMT+4)'}
                  </span>
                </p>
              </div>
              <CompactPaymentStrip lang={lang} />
            </div>
          </div>

          {/* Bottom Legal Hairline Bar */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#8f9cb5]">
            <span>
              © 2026 Rafayel Atayan · atayanart.com ·{' '}
              {lang === 'hy'
                ? 'Բոլոր իրավունքները պաշտպանված են'
                : lang === 'ru'
                ? 'Все права защищены'
                : 'All rights reserved'}
            </span>
            <div className="print:hidden flex flex-wrap items-center justify-center gap-4">
              <button type="button" onClick={() => openPolicy('privacy')} className="hover:text-[#ecc474] transition-colors">
                {lang === 'hy' ? 'Գաղտնիություն' : lang === 'ru' ? 'Конфиденциальность' : 'Privacy'}
              </button>
              <button type="button" onClick={() => openPolicy('terms')} className="hover:text-[#ecc474] transition-colors">
                {lang === 'hy' ? 'Պայմաններ' : lang === 'ru' ? 'Условия' : 'Terms'}
              </button>
              <button type="button" onClick={() => openPolicy('refund')} className="hover:text-[#ecc474] transition-colors">
                {lang === 'hy' ? 'Վերադարձ' : lang === 'ru' ? 'Возврат' : 'Refunds'}
              </button>
              <button
                type="button"
                onClick={() =>
                  handleSendPreset(
                    'general',
                    lang === 'hy'
                      ? 'Կայքի տեխնիկական նշում / խնդիր՝ '
                      : lang === 'ru'
                      ? 'Сообщение о технической проблеме: '
                      : 'Site issue report: '
                  )
                }
                className="hover:text-[#ecc474] transition-colors"
              >
                {lang === 'hy' ? 'Հաղորդել խնդրի մասին' : lang === 'ru' ? 'Сообщить об ошибке' : 'Report Issue'}
              </button>
              <span className="text-[#6fa3e6]/30">|</span>
              <button
                type="button"
                onClick={() => setAdminOpen(true)}
                className="inline-flex items-center gap-1.5 text-[#8f9cb5] hover:text-[#ecc474] transition-colors"
              >
                <Lock className="w-3 h-3" />
                <span>Admin</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {showBackTop && (
        <button
          type="button"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="print:hidden fixed right-4 sm:right-5 bottom-[8.25rem] lg:bottom-5 z-30 w-10 h-10 rounded-full bg-[#0d182c]/95 border border-[#d9a13b]/55 text-[#ecc474] flex items-center justify-center shadow-[0_6px_22px_rgba(0,0,0,0.5)] hover:bg-[#d9a13b] hover:text-[#070b14] transition-colors"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      <MusicToggle lang={lang} />
      <QuickContactDock lang={lang} />
      <MobileBottomNav lang={lang} />

      <LightboxModal
        work={lightboxWork}
        lang={lang}
        isFavorite={lightboxWork ? favorites.includes(lightboxWork.id) : false}
        isLiked={lightboxWork ? likedIds.includes(lightboxWork.id) : false}
        likeCount={lightboxWork ? likeCounts[lightboxWork.id] ?? 0 : 0}
        relatedWorks={relatedWorks}
        slideshowActive={slideshowActive}
        onToggleSlideshow={() => setSlideshowActive((v) => !v)}
        onSelectWork={openWorkModal}
        onOrderSameSize={(work) => {
          closeWorkModal();
          const topic = work.category === 'drawing' ? 'portrait' : 'mural';
          handleSendPreset(
            topic,
            lang === 'hy'
              ? `Ուզում եմ պատվիրել «${work[lang].shortLabel}» աշխատանքի նույն չափսով․ `
              : `Requesting same dimensions as "${work[lang].shortLabel}": `
          );
        }}
        onToggleFavorite={toggleFavorite}
        onToggleLike={toggleLike}
        onPreviewOnWall={handlePreviewOnWall}
        onPreviewInFrame={handlePreviewInFrame}
        onWatchVideo={handleWatchMuralVideo}
        onClose={closeWorkModal}
        onPrev={() => handleStepLightbox(-1)}
        onNext={() => handleStepLightbox(1)}
        onShowOnMap={handleShowOnMap}
        onOrderStyle={(work) => {
          closeWorkModal();
          const topic = work.category === 'drawing' ? 'portrait' : 'mural';
          const prefix =
            lang === 'hy'
              ? `Ուզում եմ պատվիրել հենց «${work[lang].shortLabel}» (${work.year}) ոճով․ `
              : lang === 'ru'
              ? `Хочу заказать в стиле «${work[lang].shortLabel}» (${work.year}): `
              : `I would like to commission something in the style of "${work[lang].shortLabel}" (${work.year}): `;
          handleSendPreset(topic, prefix);
        }}
      />

      <ArtworkCompareModal
        open={compareOpen}
        lang={lang}
        works={allWorks}
        onClose={() => setCompareOpen(false)}
        onOrderStyle={(work) => {
          const topic = work.category === 'drawing' ? 'portrait' : 'mural';
          const prefix =
            lang === 'hy'
              ? `Ուզում եմ պատվիրել «${work[lang].shortLabel}» (${work.year}) ոճով․ `
              : lang === 'ru'
              ? `Хочу заказать в стиле «${work[lang].shortLabel}» (${work.year}): `
              : `I would like to commission in the style of "${work[lang].shortLabel}" (${work.year}): `;
          handleSendPreset(topic, prefix);
        }}
      />

      <AdminPanel
        open={adminOpen}
        lang={lang}
        user={user}
        onClose={() => setAdminOpen(false)}
        onDataChanged={() => setRefreshToken((n) => n + 1)}
      />

      <QuickSearchModal
        open={searchOpen}
        lang={lang}
        works={allWorks}
        onClose={() => setSearchOpen(false)}
        onSelectWork={openWorkModal}
      />

      <GuideModalsHost
        lang={lang}
        currency={currency}
        fontScale={fontScale}
        reducedMotion={reducedMotion}
        spotlight={spotlight}
        snow={snow}
        onChangeLang={setLang}
        onChangeCurrency={setCurrency}
        onChangeFontScale={setFontScale}
        onToggleReducedMotion={() => setReducedMotion((v) => !v)}
        onToggleSpotlight={() => setSpotlight((v) => !v)}
        onToggleSnow={() => setSnow((v) => !v)}
        onSendPreset={handleSendPreset}
      />

      <BackToPrevSectionButton lang={lang} />
      <SubscribePopup lang={lang} />
      <CookieNotice lang={lang} />
      <OfflineIndicator lang={lang} />
    </div>
  );
}
